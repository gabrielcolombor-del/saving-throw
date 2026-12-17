import { randomInt, randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { pool } from '@/lib/db';
import { hashPassword } from '@/lib/gm-auth';
import { CLASSES, classePorId } from './classes';
import {
  ANTECEDENTES,
  ATRIBUTOS,
  FIDELIDADE,
  DEFESA_MAX,
  DEFESA_MIN,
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
  MAX_LEALDADE,
  MAX_VIDA_EXTRA_CAPANGA,
  NUM_CAPANGAS,
  PERMISSAO_DA_ACAO,
  dependentesDa,
  maxVidaCapanga,
  maxVidaCompanheiro,
  bloqueioHabilidade,
  escolhaLivreDaCriacao,
  periciasLivresDaCriacao,
  vagasHabilidade,
  vezesDa,
  pontosRestantes,
  sincronizarRecursos,
  vidaGanha,
  type Arma,
  type Contato,
  type Distribuicao,
  type EntradaDiario,
  type Estado,
  type Ficha,
  type FichaCompleta,
  type Item,
  type Pedido,
  type PermissaoId,
  type Permissoes,
  dinheiroTexto,
  emMontagem,
  escolhasDa,
  escolhasNovas,
  problemaEscolhas,
  type Escolhas,
} from './regras';
import { armaDoCatalogo } from './catalogo';
import { itemDoCatalogo } from './grande-catalogo';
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

// O que depende do mestre nasce desligado: ele libera na aba Acessos.
const MESA_INICIAL: DadosMesa = {
  permissoes: { dinheiro: false, habilidades: false, inventario: false, evoluir: false, compras: false },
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
      CREATE TABLE IF NOT EXISTS wwe_diario (
        id BIGSERIAL PRIMARY KEY,
        dia DATE NOT NULL DEFAULT CURRENT_DATE,
        titulo TEXT NOT NULL DEFAULT '',
        texto TEXT NOT NULL DEFAULT '',
        npcs JSONB NOT NULL DEFAULT '[]',
        local JSONB,
        autor TEXT NOT NULL DEFAULT '',
        autor_id VARCHAR(60),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS wwe_mapa (id INT PRIMARY KEY, imagem TEXT NOT NULL, versao INT NOT NULL DEFAULT 1);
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
      ALTER TABLE wwe_diario ENABLE ROW LEVEL SECURITY;
      ALTER TABLE wwe_mapa ENABLE ROW LEVEL SECURITY;
      CREATE TABLE IF NOT EXISTS wwe_pedidos (
        id BIGSERIAL PRIMARY KEY,
        ficha_id VARCHAR(60) NOT NULL REFERENCES wwe_fichas(id) ON DELETE CASCADE,
        tipo VARCHAR(30) NOT NULL,
        corpo JSONB NOT NULL,
        resumo TEXT NOT NULL,
        situacao VARCHAR(10) NOT NULL DEFAULT 'pendente',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        respondido_em TIMESTAMPTZ
      );
      ALTER TABLE wwe_pedidos ENABLE ROW LEVEL SECURITY;
      ALTER TABLE wwe_contas ADD COLUMN IF NOT EXISTS trocar BOOLEAN NOT NULL DEFAULT false;
    `);
    // Registros da primeira versão, quando dados, testes e iniciativa também rodavam aqui.
    await c.query(`DELETE FROM wwe_registros WHERE rolagem IS NOT NULL OR texto LIKE 'O mestre pediu um teste%'
      OR texto IN ('Cartas na mesa: o combate começou.', 'O combate acabou.')`);
    // A primeira versão criava fichas com Defesa 5; o livro começa em 0 e o teto agora é +4.
    await c.query(`UPDATE wwe_fichas SET dados = jsonb_set(dados, '{defesa}', '0')
      WHERE jsonb_typeof(dados->'defesa') = 'number' AND (dados->>'defesa')::numeric > ${DEFESA_MAX}`);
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
  f.escolhas = { ...escolhasNovas(), ...f.escolhas };
  // O teto do Antecedente baixou de 5 para 3 (livro): o que passou disso fica em 3.
  for (const a of ANTECEDENTES) f.antecedentes[a.id] = Math.min(f.antecedentes[a.id], MAX_ANTECEDENTE);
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
  // Permissão nova nasce desligada; as que saíram (como "rolar") somem daqui.
  const salvas: Partial<Permissoes> = rows[0].dados.permissoes ?? {};
  const permissoes = { ...MESA_INICIAL.permissoes };
  for (const p of PERMISSOES) if (typeof salvas[p.id] === 'boolean') permissoes[p.id] = salvas[p.id]!;
  return { permissoes };
}

const gravarMesa = (c: PoolClient, m: DadosMesa) =>
  c.query('UPDATE wwe_mesa SET dados = $1 WHERE id = 1', [JSON.stringify(m)]);

async function lerPedidos(onde: string, params: unknown[]): Promise<Pedido[]> {
  const { rows } = await pool!.query(
    `SELECT p.id, p.ficha_id, p.resumo, p.situacao, p.created_at, f.dados->>'nome' AS nome
       FROM wwe_pedidos p JOIN wwe_fichas f ON f.id = p.ficha_id
      WHERE ${onde} ORDER BY p.id`,
    params,
  );
  return rows.map((r) => ({
    id: Number(r.id),
    fichaId: r.ficha_id,
    nome: r.nome || r.ficha_id,
    resumo: r.resumo,
    situacao: r.situacao,
    quando: new Date(r.created_at).toISOString(),
  }));
}

async function lerDiario(): Promise<{ diario: EntradaDiario[]; mapaVersao: number }> {
  const diario = (
    await pool!.query(
      `SELECT id, to_char(dia, 'YYYY-MM-DD') AS dia, titulo, texto, npcs, local, autor, autor_id
         FROM wwe_diario ORDER BY dia DESC, id DESC LIMIT 1000`,
    )
  ).rows.map((r) => ({
    id: Number(r.id),
    dia: r.dia,
    titulo: r.titulo,
    texto: r.texto,
    npcs: r.npcs,
    local: r.local,
    autor: r.autor,
    autorId: r.autor_id,
  }));
  const mapa = await pool!.query('SELECT versao FROM wwe_mapa WHERE id = 1');
  return { diario, mapaVersao: mapa.rows[0]?.versao ?? 0 };
}

/** Imagem do mapa do grupo (data URL), para a rota que a entrega. */
export async function lerMapa(): Promise<string | null> {
  if (!pool) return null;
  const { rows } = await pool.query('SELECT imagem FROM wwe_mapa WHERE id = 1');
  return rows[0]?.imagem ?? null;
}

export async function carregarEstado(sessao: Sessao): Promise<Estado> {
  if (!pool) throw new ErroMesa('Banco de dados indisponível no momento.', 503);
  const [doDiario, mesa] = await Promise.all([lerDiario(), lerMesa(pool)]);

  // O Diário da Mesa (registros) é só do mestre: o jogador não recebe nenhuma linha dele.
  if (sessao.papel === 'jogador') {
    const [{ rows }, outras, pedidos] = await Promise.all([
      pool.query<LinhaFicha & { trocar: boolean }>(
        'SELECT f.*, c.trocar FROM wwe_fichas f JOIN wwe_contas c ON c.ficha_id = f.id WHERE c.usuario = $1',
        [sessao.usuario],
      ),
      pool.query<{ id: string; tipo: 'pj' | 'npc'; nome: string }>(
        `SELECT id, tipo, dados->>'nome' AS nome FROM wwe_fichas WHERE id <> $1 ORDER BY tipo DESC, created_at, id`,
        [sessao.fichaId],
      ),
      lerPedidos(`p.ficha_id = $1 AND (p.situacao = 'pendente' OR p.respondido_em > NOW() - INTERVAL '15 minutes')`, [
        sessao.fichaId,
      ]),
    ]);
    if (!rows[0]) throw new ErroMesa('Ficha não encontrada.', 404);
    return {
      papel: 'jogador',
      ficha: completa(rows[0], false),
      destinos: outras.rows.map((o) => ({ id: o.id, nome: o.nome || o.id, tipo: o.tipo })),
      permissoes: mesa.permissoes,
      pedidos,
      trocarSenha: rows[0].trocar,
      ...doDiario,
    };
  }
  const [registrosQ, fichasQ, contasQ, pedidos] = await Promise.all([
    pool.query('SELECT id, secreto, texto, created_at FROM wwe_registros ORDER BY id DESC LIMIT 40'),
    pool.query<LinhaFicha>('SELECT * FROM wwe_fichas ORDER BY tipo DESC, created_at, id'),
    pool.query('SELECT usuario, ficha_id, senha_hash IS NOT NULL AS tem FROM wwe_contas'),
    lerPedidos(`p.situacao = 'pendente'`, []),
  ]);
  const registros = registrosQ.rows.map((r) => ({
    id: Number(r.id),
    quando: new Date(r.created_at).toISOString(),
    secreto: r.secreto,
    texto: r.texto,
  }));
  const fichas = fichasQ.rows;
  const contas = contasQ.rows;
  const ordem = CLASSES.map((c) => c.id);
  return {
    papel: 'mestre',
    fichas: fichas
      .map((f) => completa(f, true))
      .sort((a, b) => (a.tipo === 'pj' && b.tipo === 'pj' ? ordem.indexOf(a.id) - ordem.indexOf(b.id) : 0)),
    permissoes: mesa.permissoes,
    pedidos,
    registros,
    contas: contas
      .map((c) => ({ usuario: c.usuario, fichaId: c.ficha_id, temSenha: c.tem }))
      .sort((a, b) => ordem.indexOf(a.fichaId) - ordem.indexOf(b.fichaId)),
    ...doDiario,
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


/** Ações sobre uma ficha. Jogador só alcança a própria; o mestre, qualquer uma. */
async function acaoNaFicha(c: PoolClient, sessao: Sessao, tipo: string, corpo: Corpo, aprovado = false) {
  const mestre = sessao.papel === 'mestre';
  // O ID vindo do navegador só vale para o mestre.
  const id = sessao.papel === 'jogador' ? sessao.fichaId : String(corpo.fichaId ?? '');

  const mesa = await lerMesa(c);
  // Transferências travam duas fichas: uma por vez na mesa inteira, para duas opostas não se travarem.
  if (tipo === 'transferir') await c.query('SELECT pg_advisory_xact_lock(782002)');
  const { rows } = await c.query<LinhaFicha>('SELECT * FROM wwe_fichas WHERE id = $1 FOR UPDATE', [id]);
  if (!rows[0]) throw new ErroMesa('Ficha não encontrada.', 404);
  const f = atualizada(rows[0].dados);
  const pj = rows[0].tipo === 'pj';

  const exigir = (p: PermissaoId) => {
    if (!mestre && !aprovado && !mesa.permissoes[p]) throw new ErroMesa('O mestre não liberou essa ação agora.', 403);
  };

  switch (tipo) {
    case 'marcar': {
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
      const r = f.recursos.find((x) => x.id === corpo.id);
      if (!r) throw new ErroMesa('Recurso não encontrado.', 404);
      r.usado = inteiro(corpo.valor, 0, r.max);
      break;
    }

    case 'pontos': {
      const campo = corpo.campo;
      if (campo !== 'esperanca' && campo !== 'sina' && campo !== 'xp') throw new ErroMesa('Campo inválido.');
      f[campo] = inteiro(corpo.valor, 0, 99);
      break;
    }

    case 'escrever': {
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
      exigir('dinheiro');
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

    case 'transferir': {
      exigir('dinheiro');
      const para = String(corpo.para ?? '');
      if (!para || para === id) throw new ErroMesa('Escolha para quem vai o dinheiro.');
      const valor = inteiro(corpo.valor, 0, 100000);
      if (valor < 1) throw new ErroMesa('Diga quanto vai ser transferido.');
      const motivo = texto(corpo.motivo ?? '', 120).trim();
      if (f.dinheiro < valor) throw new ErroMesa(`Só há ${dinheiroTexto(f.dinheiro)} na ficha.`);
      const alvoLinha = (
        await c.query<LinhaFicha>('SELECT * FROM wwe_fichas WHERE id = $1 FOR UPDATE', [para])
      ).rows[0];
      if (!alvoLinha) throw new ErroMesa('Essa ficha não existe mais.', 404);
      const alvo = atualizada(alvoLinha.dados);
      f.dinheiro -= valor;
      alvo.dinheiro += valor;
      await c.query('UPDATE wwe_fichas SET dados = $1 WHERE id = $2', [JSON.stringify(alvo), para]);
      // O saldo de NPC fica só com o mestre; o de jogador aparece no Diário da Mesa.
      const saldos = [
        pj && `${f.nome} agora tem ${dinheiroTexto(f.dinheiro)}`,
        alvoLinha.tipo === 'pj' && `${alvo.nome}, ${dinheiroTexto(alvo.dinheiro)}`,
      ].filter(Boolean);
      await registrar(
        c,
        `${f.nome} passou ${dinheiroTexto(valor)} para ${alvo.nome}${motivo ? ` (${motivo})` : ''}.` +
          (saldos.length ? ` ${saldos.join('; ')}.` : ''),
        !pj && alvoLinha.tipo !== 'pj',
      );
      break;
    }

    case 'comprarItem': {
      // Grande Catálogo inteiro. Aberto na montagem da ficha; depois, só quando o mestre abre a loja.
      if (!mestre && !mesa.permissoes.compras && !emMontagem(f))
        throw new ErroMesa('A loja está fechada. O mestre abre quando houver onde comprar.', 403);
      const item = itemDoCatalogo(corpo.item);
      if (!item) throw new ErroMesa('Esse item não está no Grande Catálogo.');
      if (item.preco === null) throw new ErroMesa(`${item.nome} não se vende.`);
      if (f.dinheiro < item.preco)
        throw new ErroMesa(`${item.nome} custa ${dinheiroTexto(item.preco)}; só há ${dinheiroTexto(f.dinheiro)} na ficha.`);
      if (item.dano) {
        if (f.armas.length >= 20) throw new ErroMesa('A ficha já tem 20 armas. Venda ou largue uma antes.');
        f.armas = [...f.armas, { nome: item.nome, espaco: item.espaco, dano: item.dano }];
      } else {
        if (f.itens.length >= 40) throw new ErroMesa('A ficha já tem 40 itens. Venda ou largue algum antes.');
        f.itens = [...f.itens, { nome: item.nome, espaco: item.espaco === '—' ? '' : item.espaco }];
      }
      // Centavos: o catálogo tem preços como $0,25.
      f.dinheiro = Math.round((f.dinheiro - item.preco) * 100) / 100;
      await registrar(
        c,
        `${f.nome} comprou ${item.nome} por ${dinheiroTexto(item.preco)} (Grande Catálogo${emMontagem(f) ? ', montagem da ficha' : ''}). Agora tem ${dinheiroTexto(f.dinheiro)}.`,
        !pj,
      );
      break;
    }

    case 'comprar': {
      if (!mestre && !mesa.permissoes.compras && !emMontagem(f)) throw new ErroMesa('A loja está fechada.', 403);
      const arma = armaDoCatalogo(corpo.arma);
      if (!arma) throw new ErroMesa('Essa arma não está no Grande Catálogo.');
      if (f.dinheiro < arma.preco)
        throw new ErroMesa(`${arma.nome} custa ${dinheiroTexto(arma.preco)}; só há ${dinheiroTexto(f.dinheiro)} na ficha.`);
      if (f.armas.length >= 20) throw new ErroMesa('A ficha já tem 20 armas. Venda ou largue uma antes.');
      f.dinheiro -= arma.preco;
      f.armas = [...f.armas, { nome: arma.nome, espaco: arma.espaco, dano: arma.dano }];
      await registrar(
        c,
        `${f.nome} comprou ${arma.nome} por ${dinheiroTexto(arma.preco)} (Grande Catálogo). Agora tem ${dinheiroTexto(f.dinheiro)}.`,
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

    case 'montaria': {
      // Tudo da montaria o jogador faz sozinho (Fidelidade sobe no fim da sessão, quando o mestre disser).
      const campo = corpo.campo;
      if (campo === 'fidelidade') {
        const antes = f.montaria.fidelidade;
        f.montaria.fidelidade = inteiro(corpo.valor, 0, FIDELIDADE.length - 1);
        if (f.montaria.fidelidade !== antes)
          await registrar(
            c,
            `A Fidelidade de ${f.montaria.nome || 'montaria'} (${f.nome}) ${f.montaria.fidelidade > antes ? 'subiu' : 'caiu'} para ${f.montaria.fidelidade}.`,
            !pj,
          );
      } else if (campo === 'potencia' || campo === 'resistencia') {
        f.montaria[campo] = inteiro(corpo.valor, 0, 9);
        f.montaria.vida = Math.min(f.montaria.vida, maxVidaMontaria(f));
      } else throw new ErroMesa('Campo inválido.');
      break;
    }

    case 'dependente': {
      // Gangue e Companheiro o jogador marca sozinho, como a montaria.
      const tem = dependentesDa(f);
      const campo = corpo.campo;
      if (corpo.alvo === 'gangue' && tem === 'gangue') {
        const g = f.gangue;
        if (campo === 'lealdade') {
          const antes = g.lealdade;
          g.lealdade = inteiro(corpo.valor, 0, MAX_LEALDADE);
          if (g.lealdade !== antes)
            await registrar(
              c,
              `A Lealdade da Gangue de ${f.nome} ${g.lealdade > antes ? 'subiu' : 'caiu'} para ${g.lealdade}.`,
              !pj,
            );
        } else if (campo === 'vidaExtra') {
          // Só sobe com Habilidade (Gangue Veterana, Heróis até o Fim): quem ajusta é o mestre.
          if (!mestre) throw new ErroMesa('A Vida dos capangas só muda com Habilidade; peça ao mestre.', 403);
          g.vidaExtra = inteiro(corpo.valor, 0, MAX_VIDA_EXTRA_CAPANGA);
          for (const k of g.capangas) k.vida = Math.min(k.vida, maxVidaCapanga(f));
        } else throw new ErroMesa('Campo inválido.');
      } else if (corpo.alvo === 'capanga' && tem === 'gangue') {
        const i = inteiro(corpo.indice, 0, NUM_CAPANGAS - 1);
        while (f.gangue.capangas.length < NUM_CAPANGAS) f.gangue.capangas.push({ nome: '', dor: 0, vida: 0 });
        const k = f.gangue.capangas[i];
        const quem = k.nome.trim() || `Capanga ${i + 1}`;
        if (campo === 'nome') k.nome = texto(corpo.valor, 40);
        else if (campo === 'dor') k.dor = inteiro(corpo.valor, 0, MAX_DOR);
        else if (campo === 'vida') {
          const antes = k.vida;
          k.vida = inteiro(corpo.valor, 0, maxVidaCapanga(f));
          if (k.vida === maxVidaCapanga(f) && antes < k.vida)
            await registrar(c, `${quem}, da Gangue de ${f.nome}, saiu de ação.`, !pj);
        } else throw new ErroMesa('Campo inválido.');
      } else if (corpo.alvo === 'companheiro' && tem === 'companheiro') {
        const a = f.companheiro;
        if (campo === 'nome') a.nome = texto(corpo.valor, 40);
        else if (campo === 'especie') a.especie = texto(corpo.valor, 40);
        else if (campo === 'dor') a.dor = inteiro(corpo.valor, 0, MAX_DOR);
        else if (campo === 'vida') {
          const antes = a.vida;
          a.vida = inteiro(corpo.valor, 0, maxVidaCompanheiro(f));
          if (a.vida === maxVidaCompanheiro(f) && antes < a.vida)
            await registrar(c, `${a.nome || 'O companheiro'} de ${f.nome} caiu em combate.`, !pj);
        } else throw new ErroMesa('Campo inválido.');
      } else throw new ErroMesa('Essa ficha não tem esse dependente.');
      break;
    }

    case 'habilidade': {
      exigir('habilidades');
      const classe = classePorId(f.classe);
      const h = classe?.habilidades.find((x) => x.id === corpo.id);
      if (!h) throw new ErroMesa('Habilidade inválida.');
      if (corpo.marcar === true) {
        const bloqueio = bloqueioHabilidade(f, h);
        // O mestre passa por cima de nível, requisito e vagas; só não repete além do que a ficha permite.
        if (bloqueio && (!mestre || vezesDa(f, h) >= h.vezes)) throw new ErroMesa(bloqueio);
        f.aprendidos.push(h.id);
        sincronizarRecursos(f);
        await registrar(c, `${f.nome} aprendeu a Habilidade ${h.nome}.`, !pj);
      } else {
        const i = f.aprendidos.lastIndexOf(h.id);
        if (i < 0) throw new ErroMesa(h.inicial ? 'Essa Habilidade vem com a classe.' : 'Essa Habilidade não está marcada.');
        f.aprendidos.splice(i, 1);
        if (!f.aprendidos.includes(h.id)) f.recursos = f.recursos.filter((r) => r.id !== h.id);
        await registrar(c, `${f.nome} desmarcou a Habilidade ${h.nome}.`, !pj);
      }
      break;
    }

    case 'pericia': {
      // Jogador treina uma Perícia nova ou vira Mestre nela; tirar fica com o mestre.
      exigir('evoluir');
      const nome = TODAS_PERICIAS.find((x) => x === corpo.nome);
      if (!nome) throw new ErroMesa('Perícia inválida.');
      const atual = f.pericias.find((x) => x.nome === nome);
      if (!atual) {
        f.pericias.push({ nome, mestre: false });
        await registrar(c, `${f.nome} treinou a Perícia ${nome}.`, !pj);
      } else if (!atual.mestre) {
        if (f.nivel < 5) throw new ErroMesa('Virar Mestre numa Perícia exige nível 5.');
        atual.mestre = true;
        await registrar(c, `${f.nome} virou Mestre em ${nome}.`, !pj);
      } else throw new ErroMesa('Você já é Mestre nessa Perícia.');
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

    case 'concluirEscolhas': {
      // Origem, Instinto, Aparência, Posses e Trilha: uma vez só. Depois, só o mestre reabre.
      if (f.escolhas.concluida) throw new ErroMesa('As escolhas desta ficha já foram concluídas.', 409);
      const e = objeto(corpo.escolhas);
      const textos = (v: unknown, max: number) =>
        (Array.isArray(v) ? v : []).slice(0, 20).map((x) => texto(String(x ?? ''), max).trim());
      const nova: Escolhas = {
        concluida: true,
        origem: texto(e.origem ?? '', 80),
        origemNota: texto(e.origemNota ?? '', 200).trim(),
        instinto: texto(e.instinto ?? '', 120).trim(),
        aparencia: textos(e.aparencia, 80),
        posses: textos(e.posses, 120),
        lacunas: textos(e.lacunas, 120),
        passos: f.escolhas.passos,
      };
      const problema = problemaEscolhas(f, nova);
      if (problema) throw new ErroMesa(problema);
      f.escolhas = nova;
      const origem = escolhasDa(f.classe)?.origens.find((o) => o.id === nova.origem);
      // A Habilidade que a Origem dá entra marcada (ela já conta nas vagas do nível 1).
      if (origem?.habilidade && !f.aprendidos.includes(origem.habilidade)) {
        f.aprendidos.push(origem.habilidade);
        sincronizarRecursos(f);
      }
      await registrar(
        c,
        `${f.nome} concluiu quem é: ${origem?.nome ?? nova.origem}, Instinto ${nova.instinto}, Posses ${nova.posses.join(' e ')}.`,
        !pj,
      );
      break;
    }

    case 'passoTrilha': {
      // O jogador marca o passo que a mesa combinou que valeu; desmarcar fica com o mestre.
      const trilha = escolhasDa(f.classe)?.trilha;
      if (!trilha) throw new ErroMesa('Esta ficha não tem Trilha de Redenção.');
      if (!f.escolhas.concluida) throw new ErroMesa('Conclua as escolhas da ficha antes.');
      const i = inteiro(corpo.passo, 0, trilha.passos.length - 1);
      const marcar = corpo.marcar === true;
      if (!marcar && !mestre) throw new ErroMesa('Só o mestre desmarca um passo da Trilha.', 403);
      const ultimo = trilha.passos.length - 1;
      if (marcar && i === ultimo && !mestre && trilha.passos.slice(0, ultimo).some((_, j) => !f.escolhas.passos[j]))
        throw new ErroMesa('O último passo vem depois de todos os outros.');
      const passos = Array.from({ length: trilha.passos.length }, (_, j) => !!f.escolhas.passos[j]);
      if (passos[i] === marcar) break;
      passos[i] = marcar;
      f.escolhas.passos = passos;
      await registrar(
        c,
        marcar
          ? `${f.nome} deu o passo ${i + 1} da Trilha de Redenção (${trilha.tema})${i === ultimo ? ' e chegou à Redenção' : ''}.`
          : `O passo ${i + 1} da Trilha de ${f.nome} foi desmarcado.`,
        !pj,
      );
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
      ganhos.push('1 Habilidade nova para marcar');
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
      else if (campo === 'defesa') f.defesa = inteiro(v, DEFESA_MIN, DEFESA_MAX);
      else if (campo === 'potencia' || campo === 'resistencia') f.montaria[campo] = inteiro(v, 0, 9);
      else if (campo === 'fidelidade') f.montaria.fidelidade = inteiro(v, 0, FIDELIDADE.length - 1);
      else if (campo === 'criacao') f.criacao = v === true;
      else if (campo === 'reabrirEscolhas') {
        f.escolhas = { ...f.escolhas, concluida: false };
        await registrar(c, `O mestre reabriu as escolhas de ${f.nome}.`, true);
      }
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
      else throw new ErroMesa('Campo inválido.');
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
    case 'mapa': {
      const imagem = texto(corpo.imagem ?? '', 3_000_000);
      if (!imagem) {
        await c.query('DELETE FROM wwe_mapa WHERE id = 1');
        return null;
      }
      if (!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(imagem))
        throw new ErroMesa('Envie o mapa como imagem (JPG, PNG ou WebP).');
      await c.query(
        `INSERT INTO wwe_mapa (id, imagem) VALUES (1, $1)
         ON CONFLICT (id) DO UPDATE SET imagem = EXCLUDED.imagem, versao = wwe_mapa.versao + 1`,
        [imagem],
      );
      return null;
    }
    case 'gerarSenha': {
      // O mestre pode escolher a senha; vazia, sai uma sorteada.
      // Sem letras/números que se confundem (0/O, 1/l): a senha costuma ser ditada na mesa.
      const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
      const escolhida = typeof corpo.senha === 'string' ? corpo.senha.trim() : '';
      if (escolhida && (escolhida.length < 4 || escolhida.length > 60))
        throw new ErroMesa('A senha precisa ter de 4 a 60 caracteres.');
      const senha = escolhida || Array.from({ length: 10 }, () => abc[randomInt(abc.length)]).join('');
      // Quem entra com a senha do mestre é convidado a trocar por uma só dele.
      const r = await c.query('UPDATE wwe_contas SET senha_hash = $1, versao = versao + 1, trocar = true WHERE usuario = $2', [
        hashPassword(senha),
        String(corpo.usuario ?? ''),
      ]);
      if (!r.rowCount) throw new ErroMesa('Conta não encontrada.', 404);
      return senha;
    }

    case 'responderPedido': {
      const pid = inteiro(corpo.id, 1, Number.MAX_SAFE_INTEGER);
      const { rows } = await c.query(
        `SELECT p.*, c.usuario FROM wwe_pedidos p LEFT JOIN wwe_contas c ON c.ficha_id = p.ficha_id
          WHERE p.id = $1 AND p.situacao = 'pendente' FOR UPDATE OF p`,
        [pid],
      );
      const ped = rows[0];
      if (!ped) throw new ErroMesa('Esse pedido já foi respondido.', 409);
      let situacao: 'aprovado' | 'recusado' = corpo.aprovar === true ? 'aprovado' : 'recusado';
      let aviso: string | null = null;
      if (situacao === 'aprovado') {
        // Roda como o próprio jogador, com as mesmas regras; só a permissão fica liberada.
        const dono: Sessao = { papel: 'jogador', usuario: ped.usuario ?? '', fichaId: ped.ficha_id };
        await c.query('SAVEPOINT aprovar');
        try {
          await acaoNaFicha(c, dono, ped.tipo, ped.corpo, true);
        } catch (e) {
          if (!(e instanceof ErroMesa)) throw e;
          await c.query('ROLLBACK TO SAVEPOINT aprovar');
          situacao = 'recusado';
          aviso = `Não deu para aprovar: ${e.message}`;
        }
      }
      await c.query('UPDATE wwe_pedidos SET situacao = $1, respondido_em = NOW() WHERE id = $2', [situacao, pid]);
      return aviso;
    }
  }
  throw new ErroMesa('Ação desconhecida.');
}

/** Jogador marcou algo que passa pelo mestre: confere se vale e guarda como pedido, sem mudar a ficha. */
/** Na criação, 1 Habilidade e as Perícias iniciais (2, Estudioso 3) não passam pelo mestre. */
async function criacaoLivre(c: PoolClient, sessao: Sessao & { papel: 'jogador' }, tipo: string, corpo: Corpo) {
  const habilidade = tipo === 'habilidade' && corpo.marcar === true;
  if (!habilidade && tipo !== 'pericia') return false;
  const { rows } = await c.query('SELECT dados FROM wwe_fichas WHERE id = $1', [sessao.fichaId]);
  if (!rows[0]) return false;
  const f = atualizada(rows[0].dados);
  if (habilidade) return escolhaLivreDaCriacao(f);
  // Perícia nova (não virar Mestre) enquanto sobram as da criação.
  return periciasLivresDaCriacao(f) > 0 && !f.pericias.some((x) => x.nome === corpo.nome);
}

async function pedir(c: PoolClient, sessao: Sessao & { papel: 'jogador' }, tipo: string, corpo: Corpo) {
  if (tipo === 'pericia') {
    const { rowCount } = await c.query(
      `SELECT 1 FROM wwe_pedidos WHERE ficha_id = $1 AND tipo = 'pericia' AND situacao = 'pendente' AND corpo->>'nome' = $2`,
      [sessao.fichaId, String(corpo.nome ?? '')],
    );
    if (rowCount) throw new ErroMesa('Essa Perícia já está pedida. Espere o mestre.');
  }
  if (tipo === 'habilidade' && corpo.marcar === true) {
    // Pedidos de Habilidade ainda abertos ocupam vaga: não dá para pedir a mesma duas vezes nem passar do limite.
    const abertos = (
      await c.query(`SELECT corpo FROM wwe_pedidos WHERE ficha_id = $1 AND tipo = 'habilidade' AND situacao = 'pendente'`, [
        sessao.fichaId,
      ])
    ).rows.map((r) => r.corpo as Corpo).filter((x) => x.marcar === true);
    if (abertos.some((x) => x.id === corpo.id)) throw new ErroMesa('Essa Habilidade já está pedida. Espere o mestre.');
    const f = atualizada((await c.query('SELECT dados FROM wwe_fichas WHERE id = $1', [sessao.fichaId])).rows[0].dados);
    if (abertos.length >= vagasHabilidade(f))
      throw new ErroMesa(
        abertos.length
          ? 'Sem vaga: você já pediu as Habilidades que cabem neste nível. Espere o mestre.'
          : 'Sem vaga: suba de nível para marcar outra.',
      );
  }
  const ultimo = Number((await c.query('SELECT COALESCE(MAX(id), 0) AS m FROM wwe_registros')).rows[0].m);
  const ler = async () =>
    (await c.query('SELECT dados FROM wwe_fichas WHERE id = $1', [sessao.fichaId])).rows[0]?.dados;
  const antes = JSON.stringify(await ler());
  let textos: string[] = [];
  let mudou = false;
  await c.query('SAVEPOINT pedido');
  try {
    await acaoNaFicha(c, sessao, tipo, corpo, true);
    mudou = JSON.stringify(await ler()) !== antes;
    textos = (await c.query('SELECT texto FROM wwe_registros WHERE id > $1 ORDER BY id', [ultimo])).rows.map(
      (r) => r.texto,
    );
  } finally {
    await c.query('ROLLBACK TO SAVEPOINT pedido');
  }
  if (!mudou) return null;
  // Listas vão inteiras: o pedido novo da mesma lista substitui o que ainda esperava.
  if (['itens', 'armas', 'contatos'].includes(tipo))
    await c.query(`DELETE FROM wwe_pedidos WHERE ficha_id = $1 AND tipo = $2 AND situacao = 'pendente'`, [
      sessao.fichaId,
      tipo,
    ]);
  const resumo = textos.join(' ') || RESUMO_PADRAO[tipo] || 'Mudança na ficha.';
  await c.query('INSERT INTO wwe_pedidos (ficha_id, tipo, corpo, resumo) VALUES ($1, $2, $3, $4)', [
    sessao.fichaId,
    tipo,
    JSON.stringify(corpo),
    resumo,
  ]);
  return 'Pedido enviado ao mestre. Entra na ficha quando ele aprovar.';
}

const RESUMO_PADRAO: Record<string, string> = {
  itens: 'Mudança nos itens.',
  armas: 'Mudança nas armas.',
  contatos: 'Mudança nos contatos.',
};

const ACOES_DA_MESA = new Set(['permissao', 'criarNpc', 'excluirNpc', 'gerarSenha', 'mapa', 'responderPedido']);
const ACOES_DO_DIARIO = new Set(['diarioSalvar', 'diarioExcluir']);

/** Diário do grupo: todo mundo escreve; editar e apagar, só quem escreveu e o mestre. */
async function acaoNoDiario(c: PoolClient, sessao: Sessao, tipo: string, corpo: Corpo) {
  const mestre = sessao.papel === 'mestre';
  const autorId = sessao.papel === 'jogador' ? sessao.fichaId : null;
  const id = corpo.id == null ? null : inteiro(corpo.id, 1, Number.MAX_SAFE_INTEGER);
  if (id !== null) {
    const { rows } = await c.query('SELECT autor_id FROM wwe_diario WHERE id = $1 FOR UPDATE', [id]);
    if (!rows[0]) throw new ErroMesa('Entrada não encontrada.', 404);
    if (!mestre && rows[0].autor_id !== autorId) throw new ErroMesa('Só quem escreveu (ou o mestre) mexe nesta entrada.', 403);
  }
  if (tipo === 'diarioExcluir') {
    if (id === null) throw new ErroMesa('Entrada não encontrada.', 404);
    await c.query('DELETE FROM wwe_diario WHERE id = $1', [id]);
    return;
  }
  const titulo = texto(corpo.titulo ?? '', 120).trim();
  const corpoTexto = texto(corpo.texto ?? '', 8000).trim();
  if (!titulo && !corpoTexto) throw new ErroMesa('Escreva alguma coisa antes de salvar.');
  const dia = /^\d{4}-\d{2}-\d{2}$/.test(String(corpo.dia)) ? String(corpo.dia) : null;
  const npcs = [
    ...new Set(
      (Array.isArray(corpo.npcs) ? corpo.npcs : [])
        .map((n) => texto(n, 60).trim())
        .filter(Boolean),
    ),
  ].slice(0, 20);
  let local: { nome: string; x: number | null; y: number | null } | null = null;
  if (corpo.local && typeof corpo.local === 'object') {
    const l = objeto(corpo.local);
    const nome = texto(l.nome ?? '', 80).trim();
    const xy = (v: unknown) => (v == null || v === '' ? null : Math.round(inteiro(Number(v) * 10, 0, 1000)) / 10);
    const x = xy(l.x);
    const y = xy(l.y);
    if (nome || (x !== null && y !== null)) local = { nome, x: y === null ? null : x, y: x === null ? null : y };
  }
  if (id === null) {
    let autor = 'Mestre';
    if (autorId) {
      const { rows } = await c.query<LinhaFicha>('SELECT dados FROM wwe_fichas WHERE id = $1', [autorId]);
      autor = rows[0]?.dados.nome ?? autorId;
    }
    await c.query(
      `INSERT INTO wwe_diario (dia, titulo, texto, npcs, local, autor, autor_id)
       VALUES (COALESCE($1::date, CURRENT_DATE), $2, $3, $4, $5, $6, $7)`,
      [dia, titulo, corpoTexto, JSON.stringify(npcs), local && JSON.stringify(local), autor, autorId],
    );
  } else {
    await c.query(
      `UPDATE wwe_diario SET dia = COALESCE($1::date, dia), titulo = $2, texto = $3, npcs = $4, local = $5 WHERE id = $6`,
      [dia, titulo, corpoTexto, JSON.stringify(npcs), local && JSON.stringify(local), id],
    );
  }
}

/** O jogador troca a própria senha (ou dispensa o convite do primeiro acesso). A sessão dele continua valendo. */
async function trocarMinhaSenha(c: PoolClient, usuario: string, corpo: Corpo) {
  if (corpo.pular === true) {
    await c.query('UPDATE wwe_contas SET trocar = false WHERE usuario = $1', [usuario]);
    return;
  }
  const senha = typeof corpo.senha === 'string' ? corpo.senha : '';
  if (senha.length < 6 || senha.length > 60) throw new ErroMesa('A senha nova precisa ter de 6 a 60 caracteres.');
  await c.query('UPDATE wwe_contas SET senha_hash = $1, trocar = false WHERE usuario = $2', [hashPassword(senha), usuario]);
}

export async function executarAcao(sessao: Sessao, corpo: Corpo) {
  const tipo = String(corpo.tipo ?? '');
  return transacao(async (c) => {
    if (ACOES_DO_DIARIO.has(tipo)) {
      await acaoNoDiario(c, sessao, tipo, corpo);
      return { senha: null, aviso: null };
    }
    if (ACOES_DA_MESA.has(tipo)) {
      if (sessao.papel !== 'mestre') throw new ErroMesa('Só o mestre pode fazer isso.', 403);
      if (tipo === 'responderPedido') return { senha: null, aviso: await acaoDaMesa(c, tipo, corpo) };
      return { senha: await acaoDaMesa(c, tipo, corpo), aviso: null };
    }
    if (sessao.papel === 'jogador' && tipo === 'minhaSenha') {
      await trocarMinhaSenha(c, sessao.usuario, corpo);
      return { senha: null, aviso: corpo.pular === true ? null : 'Senha trocada.' };
    }
    const p = PERMISSAO_DA_ACAO[tipo];
    if (sessao.papel === 'jogador' && p && !(await lerMesa(c)).permissoes[p]) {
      if (!(await criacaoLivre(c, sessao, tipo, corpo))) return { senha: null, aviso: await pedir(c, sessao, tipo, corpo) };
      await acaoNaFicha(c, sessao, tipo, corpo, true);
      return { senha: null, aviso: null };
    }
    await acaoNaFicha(c, sessao, tipo, corpo);
    return { senha: null, aviso: null };
  });
}
