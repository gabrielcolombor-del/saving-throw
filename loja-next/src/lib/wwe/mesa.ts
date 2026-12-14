import { randomInt, randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { pool } from '@/lib/db';
import { hashPassword } from '@/lib/gm-auth';
import { CLASSES, classePorId } from './classes';
import {
  ANTECEDENTES,
  ATRIBUTOS,
  FIDELIDADE,
  MAX_ANTECEDENTE,
  MAX_ANTECEDENTE_INICIAL,
  MAX_DOR,
  NIVEIS_CONTATO,
  PERMISSOES,
  TODAS_PERICIAS,
  bonusDoNivel,
  custoNivel,
  ehAntecedente,
  ehAtributo,
  fichaNova,
  maxVida,
  maxVidaMontaria,
  movimentosDisponiveis,
  pontosRestantes,
  sincronizarRecursos,
  vidaGanha,
  type Arma,
  type Contato,
  type Distribuicao,
  type Estado,
  type Ficha,
  type FichaCompleta,
  type Item,
  type PermissaoId,
  type Permissoes,
} from './regras';
import type { Sessao } from './sessao';

/*
 * Mesa WWE no Postgres: tabelas, leitura do estado e todas as ações de mestre e jogadores.
 * A mesa é física (dados, testes, iniciativa e Medo ficam nela); aqui só se acompanham as fichas.
 * Cada ação roda numa transação com a ficha travada (FOR UPDATE), então o mestre e o jogador
 * podem mexer na mesma ficha ao mesmo tempo sem um apagar o que o outro fez.
 */

/** Erro com mensagem pensada para aparecer na tela. */
export class ErroMesa extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

type Corpo = Record<string, unknown>;
type DadosMesa = { permissoes: Permissoes };

const MESA_INICIAL: DadosMesa = {
  permissoes: { condicoes: true, pontos: true, inventario: true, evoluir: true },
};

async function transacao<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  if (!pool) throw new ErroMesa('Banco de dados indisponível no momento.', 503);
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const r = await fn(c);
    await c.query('COMMIT');
    return r;
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

/* ---------- Tabelas e contas iniciais ---------- */

let pronto = false;

/** Cria as tabelas e uma conta (ainda sem senha) com ficha para cada classe. Repetir não muda nada. */
export async function prepararMesa() {
  if (pronto) return;
  await transacao(async (c) => {
    // Duas instâncias podem acordar juntas na Vercel; a trava evita que criem as tabelas em paralelo.
    await c.query('SELECT pg_advisory_xact_lock(782001)');
    await c.query(`
      CREATE TABLE IF NOT EXISTS wwe_fichas (
        id VARCHAR(60) PRIMARY KEY,
        tipo VARCHAR(10) NOT NULL,
        dados JSONB NOT NULL,
        segredo TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS wwe_contas (
        usuario VARCHAR(60) PRIMARY KEY,
        senha_hash TEXT,
        versao INT NOT NULL DEFAULT 0,
        ficha_id VARCHAR(60) NOT NULL REFERENCES wwe_fichas(id)
      );
      CREATE TABLE IF NOT EXISTS wwe_mesa (id INT PRIMARY KEY, dados JSONB NOT NULL);
      CREATE TABLE IF NOT EXISTS wwe_registros (
        id BIGSERIAL PRIMARY KEY,
        secreto BOOLEAN NOT NULL DEFAULT FALSE,
        texto TEXT NOT NULL DEFAULT '',
        rolagem JSONB,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      -- Só o servidor usa estas tabelas; a API pública do Supabase não enxerga nada.
      ALTER TABLE wwe_fichas ENABLE ROW LEVEL SECURITY;
      ALTER TABLE wwe_contas ENABLE ROW LEVEL SECURITY;
      ALTER TABLE wwe_mesa ENABLE ROW LEVEL SECURITY;
      ALTER TABLE wwe_registros ENABLE ROW LEVEL SECURITY;
    `);
    // Registros da primeira versão, quando dados, testes e iniciativa também rodavam aqui.
    await c.query(`DELETE FROM wwe_registros WHERE rolagem IS NOT NULL OR texto LIKE 'O mestre pediu um teste%'
      OR texto IN ('Cartas na mesa: o combate começou.', 'O combate acabou.')`);
    await c.query('INSERT INTO wwe_mesa (id, dados) VALUES (1, $1) ON CONFLICT DO NOTHING', [
      JSON.stringify(MESA_INICIAL),
    ]);
    for (const classe of CLASSES) {
      await c.query(`INSERT INTO wwe_fichas (id, tipo, dados) VALUES ($1, 'pj', $2) ON CONFLICT DO NOTHING`, [
        classe.id,
        JSON.stringify(fichaNova(classe.nome, classe.id, true)),
      ]);
      await c.query('INSERT INTO wwe_contas (usuario, ficha_id) VALUES ($1, $1) ON CONFLICT DO NOTHING', [classe.id]);
    }
  });
  pronto = true;
}

/* ---------- Leitura ---------- */

type LinhaFicha = { id: string; tipo: 'pj' | 'npc'; dados: Ficha; segredo: string };

/** Fichas gravadas antes de um campo novo existir ganham o valor padrão dele. */
const atualizada = (d: Ficha): Ficha => {
  const f = { ...fichaNova(d.nome, d.classe, d.criacao), ...d };
  // Campos da primeira versão, de quando a mesa também era jogada aqui.
  for (const velho of ['movimentosUsados', 'acoesUsadas', 'iniciativa', 'emCena', 'pedido']) delete (f as Record<string, unknown>)[velho];
  return f;
};

const completa = (l: LinhaFicha, comSegredo: boolean): FichaCompleta => ({
  ...atualizada(l.dados),
  id: l.id,
  tipo: l.tipo,
  ...(comSegredo ? { segredo: l.segredo } : {}),
});

async function lerMesa(c: Pick<PoolClient, 'query'>, travar = false): Promise<DadosMesa> {
  const { rows } = await c.query(`SELECT dados FROM wwe_mesa WHERE id = 1${travar ? ' FOR UPDATE' : ''}`);
  // Permissão nova nasce ligada; as que saíram (como "rolar") somem daqui.
  const salvas: Partial<Permissoes> = rows[0].dados.permissoes ?? {};
  const permissoes = { ...MESA_INICIAL.permissoes };
  for (const p of PERMISSOES) if (typeof salvas[p.id] === 'boolean') permissoes[p.id] = salvas[p.id]!;
  return { permissoes };
}

const gravarMesa = (c: PoolClient, m: DadosMesa) =>
  c.query('UPDATE wwe_mesa SET dados = $1 WHERE id = 1', [JSON.stringify(m)]);

export async function carregarEstado(sessao: Sessao): Promise<Estado> {
  if (!pool) throw new ErroMesa('Banco de dados indisponível no momento.', 503);
  const mestre = sessao.papel === 'mestre';
  const mesa = await lerMesa(pool);
  const registros = (
    await pool.query(
      `SELECT id, secreto, texto, created_at FROM wwe_registros
        ${mestre ? '' : 'WHERE NOT secreto'} ORDER BY id DESC LIMIT 40`,
    )
  ).rows.map((r) => ({
    id: Number(r.id),
    quando: new Date(r.created_at).toISOString(),
    secreto: r.secreto,
    texto: r.texto,
  }));

  if (sessao.papel === 'jogador') {
    const { rows } = await pool.query<LinhaFicha>('SELECT * FROM wwe_fichas WHERE id = $1', [sessao.fichaId]);
    return { papel: 'jogador', ficha: completa(rows[0], false), permissoes: mesa.permissoes, registros };
  }
  const fichas = (await pool.query<LinhaFicha>('SELECT * FROM wwe_fichas ORDER BY tipo DESC, created_at, id')).rows;
  const contas = (await pool.query('SELECT usuario, ficha_id, senha_hash IS NOT NULL AS tem FROM wwe_contas')).rows;
  const ordem = CLASSES.map((c) => c.id);
  return {
    papel: 'mestre',
    fichas: fichas
      .map((f) => completa(f, true))
      .sort((a, b) => (a.tipo === 'pj' && b.tipo === 'pj' ? ordem.indexOf(a.id) - ordem.indexOf(b.id) : 0)),
    permissoes: mesa.permissoes,
    registros,
    contas: contas
      .map((c) => ({ usuario: c.usuario, fichaId: c.ficha_id, temSenha: c.tem }))
      .sort((a, b) => ordem.indexOf(a.fichaId) - ordem.indexOf(b.fichaId)),
  };
}

/* ---------- Entrada de dados ---------- */

const inteiro = (v: unknown, min: number, max: number) => {
  const n = Math.trunc(Number(v));
  if (!Number.isFinite(n)) throw new ErroMesa('Número inválido.');
  return Math.min(max, Math.max(min, n));
};
const texto = (v: unknown, max: number) => {
  if (typeof v !== 'string') throw new ErroMesa('Texto inválido.');
  return v.slice(0, max);
};
const objeto = (v: unknown): Corpo => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new ErroMesa('Dados inválidos.');
  return v as Corpo;
};
const lista = (v: unknown, max: number): Corpo[] => {
  if (!Array.isArray(v)) throw new ErroMesa('Lista inválida.');
  return v.slice(0, max).map(objeto);
};

/* ---------- Ações ---------- */

const registrar = (c: PoolClient, textoReg: string, secreto: boolean) =>
  c.query('INSERT INTO wwe_registros (texto, secreto) VALUES ($1, $2)', [textoReg, secreto]);

/** Compara duas listas pelo nome e descreve o que entrou, saiu ou foi trocado (para o Diário). */
function mudancas(antes: { nome: string }[], depois: { nome: string }[], coisa: string) {
  const a = antes.map((x) => x.nome.trim()).filter(Boolean);
  const d = depois.map((x) => x.nome.trim()).filter(Boolean);
  const saiu = a.filter((n) => !d.includes(n));
  const entrou = d.filter((n) => !a.includes(n));
  if (saiu.length === 1 && entrou.length === 1) return [`trocou ${coisa} ${saiu[0]} por ${entrou[0]}`];
  return [...entrou.map((n) => `ganhou ${coisa} ${n}`), ...saiu.map((n) => `perdeu ${coisa} ${n}`)];
}

const dinheiroTexto = (v: number) => `$${v}`;

/** Ações sobre uma ficha. Jogador só alcança a própria; o mestre, qualquer uma. */
async function acaoNaFicha(c: PoolClient, sessao: Sessao, tipo: string, corpo: Corpo) {
  const mestre = sessao.papel === 'mestre';
  // O ID vindo do navegador só vale para o mestre.
  const id = sessao.papel === 'jogador' ? sessao.fichaId : String(corpo.fichaId ?? '');

  const mesa = await lerMesa(c);
  const { rows } = await c.query<LinhaFicha>('SELECT * FROM wwe_fichas WHERE id = $1 FOR UPDATE', [id]);
  if (!rows[0]) throw new ErroMesa('Ficha não encontrada.', 404);
  const f = atualizada(rows[0].dados);
  const pj = rows[0].tipo === 'pj';

  const exigir = (p: PermissaoId) => {
    if (!mestre && !mesa.permissoes[p]) throw new ErroMesa('O mestre não liberou essa ação agora.', 403);
  };

  switch (tipo) {
    case 'marcar': {
      exigir('condicoes');
      switch (corpo.campo) {
        case 'dor':
          f.dor = inteiro(corpo.valor, 0, MAX_DOR);
          break;
        case 'vida':
          f.vida = inteiro(corpo.valor, 0, maxVida(f));
          break;
        case 'montariaDor':
          f.montaria.dor = inteiro(corpo.valor, 0, MAX_DOR);
          break;
        case 'montariaVida':
          f.montaria.vida = inteiro(corpo.valor, 0, maxVidaMontaria(f));
          break;
        default:
          throw new ErroMesa('Campo inválido.');
      }
      break;
    }

    case 'recurso': {
      exigir('condicoes');
      const r = f.recursos.find((x) => x.id === corpo.id);
      if (!r) throw new ErroMesa('Recurso não encontrado.', 404);
      r.usado = inteiro(corpo.valor, 0, r.max);
      break;
    }

    case 'pontos': {
      exigir('pontos');
      const campo = corpo.campo;
      if (campo !== 'esperanca' && campo !== 'sina' && campo !== 'xp') throw new ErroMesa('Campo inválido.');
      f[campo] = inteiro(corpo.valor, 0, 99);
      break;
    }

    case 'escrever': {
      exigir('inventario');
      switch (corpo.campo) {
        case 'nome': {
          const nome = texto(corpo.valor, 60).trim();
          if (!nome) throw new ErroMesa('O nome não pode ficar vazio.');
          f.nome = nome;
          break;
        }
        case 'conceito':
          f.conceito = texto(corpo.valor, 200);
          break;
        case 'habilidades':
          f.habilidades = texto(corpo.valor, 4000);
          break;
        case 'anotacoes':
          f.anotacoes = texto(corpo.valor, 8000);
          break;
        case 'montaria':
          f.montaria.nome = texto(corpo.valor, 60);
          break;
        default:
          throw new ErroMesa('Campo inválido.');
      }
      break;
    }

    case 'itens': {
      exigir('inventario');
      const antes = f.itens;
      f.itens = lista(corpo.valor, 40).map(
        (i): Item => ({ nome: texto(i.nome, 120), espaco: texto(i.espaco, 10) }),
      );
      for (const m of mudancas(antes, f.itens, 'o item')) await registrar(c, `${f.nome} ${m}.`, !pj);
      break;
    }

    case 'armas': {
      exigir('inventario');
      const antes = f.armas;
      f.armas = lista(corpo.valor, 20).map(
        (a): Arma => ({ nome: texto(a.nome, 120), espaco: texto(a.espaco, 10), dano: texto(a.dano, 40) }),
      );
      for (const m of mudancas(antes, f.armas, 'a arma')) await registrar(c, `${f.nome} ${m}.`, !pj);
      break;
    }

    case 'dinheiro': {
      exigir('inventario');
      const valor = inteiro(corpo.valor, -100000, 100000);
      const motivo = texto(corpo.motivo ?? '', 120).trim();
      if (!valor) throw new ErroMesa('Diga quanto entrou ou saiu.');
      if (!motivo) throw new ErroMesa('Diga o motivo: ele vai para o Diário da Mesa.');
      if (f.dinheiro + valor < 0) throw new ErroMesa(`Só há ${dinheiroTexto(f.dinheiro)} na ficha.`);
      f.dinheiro += valor;
      await registrar(
        c,
        `${f.nome} ${valor > 0 ? 'recebeu' : 'gastou'} ${dinheiroTexto(Math.abs(valor))} (${motivo}). Agora tem ${dinheiroTexto(f.dinheiro)}.`,
        !pj,
      );
      break;
    }

    case 'contatos': {
      exigir('inventario');
      const antes = f.contatos;
      f.contatos = lista(corpo.valor, 30).map(
        (x): Contato => ({
          nome: texto(x.nome, 80),
          quem: texto(x.quem, 160),
          deve: texto(x.deve, 160),
          // Contato novo entra no Nível 1; só o mestre mexe no nível.
          nivel: mestre ? inteiro(x.nivel, 1, NIVEIS_CONTATO.length) : 1,
        }),
      );
      if (!mestre)
        for (const novo of f.contatos) {
          const velho = antes.find((v) => v.nome.trim() && v.nome.trim() === novo.nome.trim());
          if (velho) novo.nivel = velho.nivel;
        }
      for (const m of mudancas(antes, f.contatos, 'o contato')) await registrar(c, `${f.nome} ${m}.`, !pj);
      for (const novo of f.contatos) {
        const velho = antes.find((v) => v.nome.trim() && v.nome.trim() === novo.nome.trim());
        if (velho && velho.nivel !== novo.nivel)
          await registrar(
            c,
            `O contato ${novo.nome} de ${f.nome} agora é ${NIVEIS_CONTATO[novo.nivel - 1][0]} (Nível ${novo.nivel}).`,
            !pj,
          );
      }
      break;
    }

    case 'concluirCriacao': {
      if (!f.criacao) throw new ErroMesa('Os pontos desta ficha já foram distribuídos.', 409);
      const atr = objeto(corpo.atributos);
      const ant = objeto(corpo.antecedentes);
      const d: Distribuicao = {
        atributos: { ...f.atributos },
        antecedentes: { ...f.antecedentes },
        potencia: inteiro(corpo.potencia, 0, 9),
        resistencia: inteiro(corpo.resistencia, 0, 9),
      };
      for (const a of ATRIBUTOS) d.atributos[a.id] = inteiro(atr[a.id], 0, 9);
      for (const a of ANTECEDENTES) d.antecedentes[a.id] = inteiro(ant[a.id], 0, 9);
      const resta = pontosRestantes(d);
      if (resta.atributos !== 0 || resta.antecedentes !== 0 || resta.montaria !== 0)
        throw new ErroMesa('Distribua exatamente todos os pontos antes de concluir.');
      if (Object.values(d.antecedentes).some((v) => v > MAX_ANTECEDENTE_INICIAL))
        throw new ErroMesa(`No nível 1, cada Antecedente vai até ${MAX_ANTECEDENTE_INICIAL}.`);
      f.atributos = d.atributos;
      f.antecedentes = d.antecedentes;
      f.montaria.potencia = d.potencia;
      f.montaria.resistencia = d.resistencia;
      f.criacao = false;
      await registrar(c, `${f.nome} está com a ficha pronta.`, false);
      break;
    }

    case 'evoluir': {
      exigir('evoluir');
      if (f.criacao) throw new ErroMesa('Distribua os pontos iniciais antes de evoluir.');
      const custo = custoNivel(f.nivel);
      if (f.xp < custo) throw new ErroMesa(`Faltam ${custo - f.xp} XP para o próximo nível.`);
      const novo = f.nivel + 1;
      const bonus = bonusDoNivel(novo);
      const ganhos: string[] = [];
      const vida = vidaGanha(f, novo);
      if (vida) {
        f.vidaExtra += vida;
        ganhos.push(`+${vida} de Vida`);
      }
      if (bonus.atributo) {
        const a = ATRIBUTOS.find((x) => x.id === corpo.atributo);
        if (!a) throw new ErroMesa('Escolha o Atributo que sobe neste nível.');
        f.atributos[a.id] += 1;
        ganhos.push(`+1 em ${a.nome}`);
      }
      if (bonus.antecedente) {
        const a = ANTECEDENTES.find((x) => x.id === corpo.antecedente);
        if (!a) throw new ErroMesa('Escolha o Antecedente que sobe neste nível.');
        if (f.antecedentes[a.id] >= MAX_ANTECEDENTE) throw new ErroMesa(`${a.nome} já está no máximo.`);
        f.antecedentes[a.id] += 1;
        ganhos.push(`+1 em ${a.nome}`);
      }
      const opcoes = movimentosDisponiveis(f);
      if (opcoes.length > 0) {
        const escolha = opcoes.find((m) => m.id === corpo.movimento);
        if (!escolha) throw new ErroMesa('Escolha uma Habilidade disponível para o seu nível.');
        f.aprendidos.push(escolha.id);
        sincronizarRecursos(f);
        ganhos.push(`aprendeu ${escolha.nome}`);
      }
      await registrar(
        c,
        `${f.nome} gastou ${custo} XP e chegou ao nível ${novo}${ganhos.length ? `: ${ganhos.join(', ')}` : ''}.`,
        !pj,
      );
      // Livro, seção 8: ao subir, o XP volta a 0.
      f.xp = 0;
      f.nivel = novo;
      break;
    }

    /* ----- Só do mestre ----- */

    case 'editar': {
      if (!mestre) throw new ErroMesa('Só o mestre pode fazer isso.', 403);
      const v = corpo.valor;
      const campo = String(corpo.campo);
      if (ehAtributo(campo)) f.atributos[campo] = inteiro(v, 0, 9);
      else if (campo.startsWith('antecedente:') && ehAntecedente(campo.slice(12)))
        f.antecedentes[campo.slice(12) as keyof Ficha['antecedentes']] = inteiro(v, 0, MAX_ANTECEDENTE);
      else if (campo === 'nivel') f.nivel = inteiro(v, 1, 20);
      else if (campo === 'xp' || campo === 'esperanca' || campo === 'sina') f[campo] = inteiro(v, 0, 99);
      else if (campo === 'defesa') f.defesa = inteiro(v, 0, 20);
      else if (campo === 'potencia' || campo === 'resistencia') f.montaria[campo] = inteiro(v, 0, 9);
      else if (campo === 'fidelidade') f.montaria.fidelidade = inteiro(v, 0, FIDELIDADE.length - 1);
      else if (campo === 'criacao') f.criacao = v === true;
      else if (campo === 'pericia') {
        // Ciclo: sem a Perícia → treinada → Mestre ★ → sem a Perícia.
        const nome = TODAS_PERICIAS.find((x) => x === v);
        if (!nome) throw new ErroMesa('Perícia inválida.');
        const atual = f.pericias.find((x) => x.nome === nome);
        let msg: string;
        if (!atual) {
          f.pericias.push({ nome, mestre: false });
          msg = `${f.nome} treinou a Perícia ${nome}.`;
        } else if (!atual.mestre) {
          atual.mestre = true;
          msg = `${f.nome} virou Mestre em ${nome}.`;
        } else {
          f.pericias = f.pericias.filter((x) => x.nome !== nome);
          msg = `${f.nome} não tem mais a Perícia ${nome}.`;
        }
        await registrar(c, msg, !pj);
      } else if (campo === 'vidaExtra') f.vidaExtra = inteiro(v, 0, 40);
      else if (campo === 'segredo')
        await c.query('UPDATE wwe_fichas SET segredo = $1 WHERE id = $2', [texto(v, 8000), id]);
      else if (campo === 'movimento') {
        // Liga/desliga um movimento da classe fora do caminho normal de XP.
        const classe = classePorId(f.classe);
        const m = [...(classe?.evolucao ?? []), ...(classe?.avancados ?? [])].find((x) => x.id === v);
        if (!m) throw new ErroMesa('Movimento inválido.');
        f.aprendidos = f.aprendidos.includes(m.id)
          ? f.aprendidos.filter((x) => x !== m.id)
          : [...f.aprendidos, m.id];
        if (f.aprendidos.includes(m.id)) sincronizarRecursos(f);
        else f.recursos = f.recursos.filter((r) => r.id !== m.id);
      } else throw new ErroMesa('Campo inválido.');
      // Baixar um atributo encolhe os círculos: o que estava riscado não pode passar do novo máximo.
      f.vida = Math.min(f.vida, maxVida(f));
      f.montaria.vida = Math.min(f.montaria.vida, maxVidaMontaria(f));
      break;
    }

    default:
      throw new ErroMesa('Ação desconhecida.');
  }

  await c.query('UPDATE wwe_fichas SET dados = $1 WHERE id = $2', [JSON.stringify(f), id]);
}

/** Ações da mesa inteira, exclusivas do mestre. Devolve a senha nova quando gera uma. */
async function acaoDaMesa(c: PoolClient, tipo: string, corpo: Corpo): Promise<string | null> {
  switch (tipo) {
    case 'permissao': {
      const p = PERMISSOES.find((x) => x.id === corpo.id);
      if (!p) throw new ErroMesa('Permissão inválida.');
      const mesa = await lerMesa(c, true);
      mesa.permissoes[p.id] = corpo.valor === true;
      await gravarMesa(c, mesa);
      return null;
    }
    case 'criarNpc': {
      const nome = texto(corpo.nome, 60).trim();
      if (!nome) throw new ErroMesa('Dê um nome ao NPC.');
      const classe = classePorId(typeof corpo.classe === 'string' ? corpo.classe : null);
      await c.query(`INSERT INTO wwe_fichas (id, tipo, dados) VALUES ($1, 'npc', $2)`, [
        `npc-${randomUUID()}`,
        JSON.stringify(fichaNova(nome, classe?.id ?? null, false)),
      ]);
      return null;
    }
    case 'excluirNpc':
      await c.query(`DELETE FROM wwe_fichas WHERE id = $1 AND tipo = 'npc'`, [String(corpo.fichaId ?? '')]);
      return null;
    case 'gerarSenha': {
      // Sem letras/números que se confundem (0/O, 1/l): a senha costuma ser ditada na mesa.
      const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
      const senha = Array.from({ length: 10 }, () => abc[randomInt(abc.length)]).join('');
      const r = await c.query('UPDATE wwe_contas SET senha_hash = $1, versao = versao + 1 WHERE usuario = $2', [
        hashPassword(senha),
        String(corpo.usuario ?? ''),
      ]);
      if (!r.rowCount) throw new ErroMesa('Conta não encontrada.', 404);
      return senha;
    }
  }
  throw new ErroMesa('Ação desconhecida.');
}

const ACOES_DA_MESA = new Set(['permissao', 'criarNpc', 'excluirNpc', 'gerarSenha']);

export async function executarAcao(sessao: Sessao, corpo: Corpo) {
  const tipo = String(corpo.tipo ?? '');
  return transacao(async (c) => {
    if (ACOES_DA_MESA.has(tipo)) {
      if (sessao.papel !== 'mestre') throw new ErroMesa('Só o mestre pode fazer isso.', 403);
      return { senha: await acaoDaMesa(c, tipo, corpo) };
    }
    await acaoNaFicha(c, sessao, tipo, corpo);
    return { senha: null };
  });
}
