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
  MODOS,
  PERMISSOES,
  custoNivel,
  ehAntecedente,
  ehAtributo,
  fichaNova,
  maxAcoes,
  maxMovimentos,
  maxVida,
  maxVidaMontaria,
  movimentosDisponiveis,
  nomeAlvo,
  pontosRestantes,
  resolverTeste,
  sincronizarRecursos,
  valorAlvo,
  type AlvoId,
  type Arma,
  type Distribuicao,
  type Estado,
  type Ficha,
  type FichaCompleta,
  type Item,
  type Modo,
  type Pedido,
  type PermissaoId,
  type Permissoes,
  type Rolagem,
} from './regras';
import type { Sessao } from './sessao';

/*
 * Mesa WWE no Postgres: tabelas, leitura do estado e todas as ações de mestre e jogadores.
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
type DadosMesa = { medo: number; permissoes: Permissoes };

const MESA_INICIAL: DadosMesa = {
  medo: 0,
  permissoes: { rolar: true, condicoes: true, pontos: true, inventario: true, evoluir: true },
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
const atualizada = (d: Ficha): Ficha => ({ ...fichaNova(d.nome, d.classe, d.criacao), ...d });

const completa = (l: LinhaFicha, comSegredo: boolean): FichaCompleta => ({
  ...atualizada(l.dados),
  id: l.id,
  tipo: l.tipo,
  ...(comSegredo ? { segredo: l.segredo } : {}),
});

async function lerMesa(c: Pick<PoolClient, 'query'>, travar = false): Promise<DadosMesa> {
  const { rows } = await c.query(`SELECT dados FROM wwe_mesa WHERE id = 1${travar ? ' FOR UPDATE' : ''}`);
  return rows[0].dados;
}

const gravarMesa = (c: PoolClient, m: DadosMesa) =>
  c.query('UPDATE wwe_mesa SET dados = $1 WHERE id = 1', [JSON.stringify(m)]);

export async function carregarEstado(sessao: Sessao): Promise<Estado> {
  if (!pool) throw new ErroMesa('Banco de dados indisponível no momento.', 503);
  const mestre = sessao.papel === 'mestre';
  const mesa = await lerMesa(pool);
  const registros = (
    await pool.query(
      `SELECT id, secreto, texto, rolagem, created_at FROM wwe_registros
        ${mestre ? '' : 'WHERE NOT secreto'} ORDER BY id DESC LIMIT 40`,
    )
  ).rows.map((r) => ({
    id: Number(r.id),
    quando: new Date(r.created_at).toISOString(),
    secreto: r.secreto,
    texto: r.texto,
    rolagem: r.rolagem,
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
    medo: mesa.medo,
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
const alvoValido = (v: unknown): AlvoId => {
  if (ehAtributo(v) || ehAntecedente(v)) return v;
  throw new ErroMesa('Teste inválido.');
};
const modoValido = (v: unknown): Modo => MODOS.find((m) => m.id === v)?.id ?? 'normal';

/* ---------- Ações ---------- */

const d6 = () => randomInt(1, 7);

const registrar = (c: PoolClient, textoReg: string, secreto: boolean, rolagem: Rolagem | null = null) =>
  c.query('INSERT INTO wwe_registros (texto, secreto, rolagem) VALUES ($1, $2, $3)', [
    textoReg,
    secreto,
    rolagem ? JSON.stringify(rolagem) : null,
  ]);

/** Ações sobre uma ficha. Jogador só alcança a própria; o mestre, qualquer uma. */
async function acaoNaFicha(c: PoolClient, sessao: Sessao, tipo: string, corpo: Corpo) {
  const mestre = sessao.papel === 'mestre';
  // O ID vindo do navegador só vale para o mestre.
  const id = sessao.papel === 'jogador' ? sessao.fichaId : String(corpo.fichaId ?? '');

  // Ordem fixa das travas (mesa, depois ficha) para duas ações nunca se esperarem mutuamente.
  const mesa = await lerMesa(c, tipo === 'rolar');
  const { rows } = await c.query<LinhaFicha>('SELECT * FROM wwe_fichas WHERE id = $1 FOR UPDATE', [id]);
  if (!rows[0]) throw new ErroMesa('Ficha não encontrada.', 404);
  const f = atualizada(rows[0].dados);
  const pj = rows[0].tipo === 'pj';

  const exigir = (p: PermissaoId) => {
    if (!mestre && !mesa.permissoes[p]) throw new ErroMesa('O mestre não liberou essa ação agora.', 403);
  };
  let rolagem: Rolagem | null = null;

  switch (tipo) {
    case 'rolar': {
      // Teste pedido pelo mestre vale mesmo com a rolagem livre desligada, nos termos do pedido.
      const pedido = corpo.pedido === true ? f.pedido : null;
      if (corpo.pedido === true && !pedido) throw new ErroMesa('Esse pedido de teste já foi respondido.', 409);
      if (!pedido) exigir('rolar');
      if (!mestre && f.criacao) throw new ErroMesa('Distribua os pontos da ficha antes de rolar.');
      const alvo = pedido?.alvo ?? alvoValido(corpo.alvo);
      const modo = pedido?.modo ?? modoValido(corpo.modo);
      const ajuste = pedido?.ajuste ?? inteiro(corpo.ajuste ?? 0, -5, 5);
      const valor = valorAlvo(f, alvo);
      const r = resolverTeste(d6, modo, valor, ajuste);
      const ganhos: string[] = [];
      if (pj) {
        if (r.esperanca > r.medo) {
          f.esperanca += 1;
          ganhos.push('+1 Esperança');
        } else {
          mesa.medo += 1;
          ganhos.push('+1 Medo para o Mestre');
        }
        if (r.resultado === 'falha' || r.resultado === 'desastre') {
          f.xp += 1;
          ganhos.push('+1 XP');
        }
        await gravarMesa(c, mesa);
      }
      rolagem = { quem: f.nome, alvo, modo, valor, ajuste, ganhos, motivo: pedido?.motivo ?? '', ...r };
      if (pedido) f.pedido = null;
      await registrar(c, '', !pj, rolagem);
      break;
    }

    case 'marcar': {
      exigir('condicoes');
      switch (corpo.campo) {
        case 'dor':
          f.dor = inteiro(corpo.valor, 0, MAX_DOR);
          break;
        case 'vida':
          f.vida = inteiro(corpo.valor, 0, maxVida(f));
          break;
        case 'movimentosUsados':
          f.movimentosUsados = inteiro(corpo.valor, 0, maxMovimentos(f));
          break;
        case 'acoesUsadas':
          f.acoesUsadas = inteiro(corpo.valor, 0, maxAcoes(f));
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

    case 'novoTurno':
      exigir('condicoes');
      f.movimentosUsados = 0;
      f.acoesUsadas = 0;
      break;

    case 'recurso': {
      exigir('condicoes');
      const r = f.recursos.find((x) => x.id === corpo.id);
      if (!r) throw new ErroMesa('Recurso não encontrado.', 404);
      r.usado = inteiro(corpo.valor, 0, r.max);
      break;
    }

    case 'gastar': {
      exigir('pontos');
      const campo = corpo.campo === 'sina' ? 'sina' : 'esperanca';
      if (f[campo] < 1) throw new ErroMesa(campo === 'sina' ? 'Sem Cartas de Sina.' : 'Sem pontos de Esperança.');
      f[campo] -= 1;
      await registrar(c, `${f.nome} gastou 1 ${campo === 'sina' ? 'Carta de Sina' : 'ponto de Esperança'}.`, !pj);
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

    case 'itens':
      exigir('inventario');
      f.itens = lista(corpo.valor, 40).map(
        (i): Item => ({ nome: texto(i.nome, 120), espaco: texto(i.espaco, 10) }),
      );
      break;

    case 'armas':
      exigir('inventario');
      f.armas = lista(corpo.valor, 20).map(
        (a): Arma => ({ nome: texto(a.nome, 120), espaco: texto(a.espaco, 10), dano: texto(a.dano, 40) }),
      );
      break;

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
      const opcoes = movimentosDisponiveis(f);
      if (opcoes.length > 0) {
        const escolha = opcoes.find((m) => m.id === corpo.movimento);
        if (!escolha) throw new ErroMesa('Escolha um movimento disponível para o seu nível.');
        f.aprendidos.push(escolha.id);
        sincronizarRecursos(f);
        await registrar(c, `${f.nome} chegou ao nível ${f.nivel + 1} e aprendeu ${escolha.nome}.`, !pj);
      } else {
        await registrar(c, `${f.nome} chegou ao nível ${f.nivel + 1}.`, !pj);
      }
      f.xp -= custo;
      f.nivel += 1;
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
      else if (campo === 'emCena') f.emCena = v === true;
      else if (campo === 'criacao') f.criacao = v === true;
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
      f.movimentosUsados = Math.min(f.movimentosUsados, maxMovimentos(f));
      f.acoesUsadas = Math.min(f.acoesUsadas, maxAcoes(f));
      break;
    }

    default:
      throw new ErroMesa('Ação desconhecida.');
  }

  await c.query('UPDATE wwe_fichas SET dados = $1 WHERE id = $2', [JSON.stringify(f), id]);
  return rolagem;
}

const NAIPES = ['♠', '♥', '♦', '♣'];
const CARTAS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

/** Ações da mesa inteira, exclusivas do mestre. Devolve a senha nova quando gera uma. */
async function acaoDaMesa(c: PoolClient, tipo: string, corpo: Corpo): Promise<string | null> {
  switch (tipo) {
    case 'medo': {
      const mesa = await lerMesa(c, true);
      mesa.medo = inteiro(corpo.valor, 0, 99);
      await gravarMesa(c, mesa);
      return null;
    }
    case 'permissao': {
      const p = PERMISSOES.find((x) => x.id === corpo.id);
      if (!p) throw new ErroMesa('Permissão inválida.');
      const mesa = await lerMesa(c, true);
      mesa.permissoes[p.id] = corpo.valor === true;
      await gravarMesa(c, mesa);
      return null;
    }
    case 'pedirTeste': {
      const pedido: Pedido = {
        alvo: alvoValido(corpo.alvo),
        modo: modoValido(corpo.modo),
        ajuste: inteiro(corpo.ajuste ?? 0, -5, 5),
        motivo: texto(corpo.motivo ?? '', 200).trim(),
      };
      const todos = corpo.para === 'todos';
      const { rows } = await c.query<LinhaFicha>(
        `UPDATE wwe_fichas SET dados = jsonb_set(dados, '{pedido}', $1::jsonb)
          WHERE tipo = 'pj' AND ($2::boolean OR id = $3) RETURNING *`,
        [JSON.stringify(pedido), todos, String(corpo.para ?? '')],
      );
      if (rows.length === 0) throw new ErroMesa('Escolha para quem é o teste.');
      const quem = todos ? 'todos' : rows[0].dados.nome;
      await registrar(c, `O mestre pediu um teste de ${nomeAlvo(pedido.alvo)} para ${quem}.`, false);
      return null;
    }
    case 'cancelarPedido':
      await c.query(`UPDATE wwe_fichas SET dados = jsonb_set(dados, '{pedido}', 'null') WHERE id = $1`, [
        String(corpo.fichaId ?? ''),
      ]);
      return null;
    case 'iniciativa': {
      const { rows } = await c.query<LinhaFicha>('SELECT * FROM wwe_fichas ORDER BY id FOR UPDATE');
      const baralho = CARTAS.flatMap((v) => NAIPES.map((n) => v + n));
      for (const l of rows) {
        const age = corpo.limpar !== true && (l.tipo === 'pj' ? !l.dados.criacao : l.dados.emCena);
        l.dados.iniciativa = age && baralho.length ? baralho.splice(randomInt(baralho.length), 1)[0] : '';
        l.dados.movimentosUsados = 0;
        l.dados.acoesUsadas = 0;
        await c.query('UPDATE wwe_fichas SET dados = $1 WHERE id = $2', [JSON.stringify(l.dados), l.id]);
      }
      await registrar(c, corpo.limpar === true ? 'O combate acabou.' : 'Cartas na mesa: o combate começou.', false);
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

const ACOES_DA_MESA = new Set([
  'medo',
  'permissao',
  'pedirTeste',
  'cancelarPedido',
  'iniciativa',
  'criarNpc',
  'excluirNpc',
  'gerarSenha',
]);

export async function executarAcao(sessao: Sessao, corpo: Corpo) {
  const tipo = String(corpo.tipo ?? '');
  return transacao(async (c) => {
    if (ACOES_DA_MESA.has(tipo)) {
      if (sessao.papel !== 'mestre') throw new ErroMesa('Só o mestre pode fazer isso.', 403);
      return { rolagem: null, senha: await acaoDaMesa(c, tipo, corpo) };
    }
    return { rolagem: await acaoNaFicha(c, sessao, tipo, corpo), senha: null };
  });
}
