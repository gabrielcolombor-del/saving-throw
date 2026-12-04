import { classePorId, type Movimento } from './classes';

/*
 * Regras da campanha WWE (Velho Oeste) que valem para o servidor e para as telas.
 * Nada aqui acessa banco: só tipos, contas e validações.
 */

export const ATRIBUTOS = [
  { id: 'fisico', nome: 'Físico', efeito: '+1 Círculo de Vida por ponto' },
  { id: 'velocidade', nome: 'Velocidade', efeito: '+1 Movimento por ponto' },
  { id: 'intelecto', nome: 'Intelecto', efeito: '+1 Antecedente por ponto' },
  { id: 'coragem', nome: 'Coragem', efeito: '+1 Ação de Combate por ponto' },
] as const;

export const ANTECEDENTES = [
  { id: 'atencao', nome: 'Atenção', dica: 'Ficar alerta, notar emboscadas e detalhes', icone: 'fa-eye' },
  { id: 'roubo', nome: 'Roubo', dica: 'Furtividade, destrancar portas e afanar itens', icone: 'fa-mask' },
  { id: 'medicina', nome: 'Medicina', dica: 'Curar ferimentos, tratar doenças e estabilizar aliados', icone: 'fa-kit-medical' },
  { id: 'suor', nome: 'Suor', dica: 'Esforço físico, trabalho pesado, escalar e nadar', icone: 'fa-hammer' },
  { id: 'montaria', nome: 'Montaria', dica: 'Lidar com cavalos e guiar diligências', icone: 'fa-horse' },
  { id: 'tradicao', nome: 'Tradição', dica: 'Conhecimentos gerais, história e sobrevivência', icone: 'fa-feather' },
  { id: 'negocios', nome: 'Negócios', dica: 'Lábia, persuasão, comércio e enganação', icone: 'fa-coins' },
  { id: 'violencia', nome: 'Violência', dica: 'Lutar, atirar e causar dano', icone: 'fa-gun' },
] as const;

export type AtributoId = (typeof ATRIBUTOS)[number]['id'];
export type AntecedenteId = (typeof ANTECEDENTES)[number]['id'];
export type AlvoId = AtributoId | AntecedenteId;

export const EFEITOS_DOR = [
  ['Atordoamento', '-1 Ação de Combate no próximo turno.'],
  ['Queda', 'Gaste 1 Movimento para levantar.'],
  ['Distração', 'Não pode atacar o mesmo alvo no próximo ataque.'],
  ['Sangramento', '+1 Círculo de Dor por turno até o fim do combate.'],
  ['Intimidação', 'Se afaste do atacante no próximo turno.'],
  ['Desorientação', 'Testes de Violência -1 no próximo turno.'],
] as const;

export const FIDELIDADE = [
  'Montaria estranha: sem bônus.',
  'Atende quando chamada pelo nome.',
  'Ganha +1 ponto em um dos dois Atributos à sua escolha.',
  'Quando chamada, vai até você se estiver dentro de 500m de raio.',
  'Sem penalidades para saltar obstáculos perigosos.',
  'Ganha +1 ponto em um dos dois Atributos à sua escolha.',
] as const;

/** O que os jogadores podem fazer sozinhos; o mestre liga e desliga cada uma. */
export const PERMISSOES = [
  { id: 'rolar', nome: 'Rolar testes livremente', dica: 'Desligado, só rolam quando você pedir um teste.' },
  { id: 'condicoes', nome: 'Marcar dor, vida e recursos', dica: 'Círculos, ações, movimentos e usos de habilidade.' },
  { id: 'pontos', nome: 'Gastar Esperança e Cartas de Sina', dica: 'O ganho é sempre do sistema ou seu.' },
  { id: 'inventario', nome: 'Editar itens, armas e anotações', dica: 'Inclui nome, conceito e nome da montaria.' },
  { id: 'evoluir', nome: 'Subir de nível com XP', dica: 'O sistema cobra o XP e só libera movimentos válidos.' },
] as const;
export type PermissaoId = (typeof PERMISSOES)[number]['id'];
export type Permissoes = Record<PermissaoId, boolean>;

export type Modo = 'normal' | 'vantagem' | 'desvantagem';
export const MODOS: { id: Modo; nome: string }[] = [
  { id: 'normal', nome: 'Normal' },
  { id: 'vantagem', nome: 'Vantagem' },
  { id: 'desvantagem', nome: 'Desvantagem' },
];

export type Pedido = { alvo: AlvoId; modo: Modo; ajuste: number; motivo: string };
export type Item = { nome: string; espaco: string };
export type Arma = { nome: string; espaco: string; dano: string };
export type Recurso = { id: string; nome: string; usado: number; max: number };

export type Ficha = {
  nome: string;
  conceito: string;
  classe: string | null;
  nivel: number;
  xp: number;
  /** true enquanto o jogador ainda não distribuiu os pontos iniciais */
  criacao: boolean;
  atributos: Record<AtributoId, number>;
  antecedentes: Record<AntecedenteId, number>;
  /** Círculos riscados (não os restantes), como na ficha de papel */
  dor: number;
  vida: number;
  movimentosUsados: number;
  acoesUsadas: number;
  defesa: number;
  iniciativa: string;
  esperanca: number;
  sina: number;
  /** Movimentos aprendidos ao evoluir; os iniciais da classe são sempre dela */
  aprendidos: string[];
  habilidades: string;
  recursos: Recurso[];
  itens: Item[];
  armas: Arma[];
  montaria: { nome: string; potencia: number; resistencia: number; fidelidade: number; dor: number; vida: number };
  anotacoes: string;
  emCena: boolean;
  pedido: Pedido | null;
};

export type FichaCompleta = Ficha & { id: string; tipo: 'pj' | 'npc'; segredo?: string };

export type Rolagem = {
  quem: string;
  alvo: AlvoId;
  modo: Modo;
  dados: number[];
  descartado: number | null;
  esperanca: number;
  medo: number;
  valor: number;
  ajuste: number;
  total: number;
  resultado: 'triunfo' | 'sucesso' | 'parcial' | 'falha' | 'desastre';
  ganhos: string[];
  motivo: string;
};
export type Registro = { id: number; quando: string; secreto: boolean; texto: string; rolagem: Rolagem | null };

export type Conta = { usuario: string; fichaId: string; temSenha: boolean };

export type EstadoJogador = {
  papel: 'jogador';
  ficha: FichaCompleta;
  permissoes: Permissoes;
  registros: Registro[];
};
export type EstadoMestre = {
  papel: 'mestre';
  fichas: FichaCompleta[];
  medo: number;
  permissoes: Permissoes;
  registros: Registro[];
  contas: Conta[];
};
export type Estado = EstadoJogador | EstadoMestre;

export const RESULTADOS: Record<Rolagem['resultado'], { nome: string; texto: string }> = {
  triunfo: { nome: 'Triunfo', texto: 'Sucesso crítico: tudo sai melhor que a encomenda.' },
  sucesso: { nome: 'Sucesso total', texto: 'A ação é bem-sucedida, sem complicações.' },
  parcial: { nome: 'Sucesso parcial', texto: 'Funciona, mas com um custo ou uma escolha difícil.' },
  falha: { nome: 'Falha', texto: 'Dá errado e o pior acontece, mas você aprende com o erro.' },
  desastre: { nome: 'Desastre', texto: 'Falha crítica: o Oeste cobra caro.' },
};

/* ---------- Contas da ficha ---------- */

export const PONTOS_ATRIBUTO = 4;
export const PONTOS_ANTECEDENTE = 4;
export const PONTOS_MONTARIA = 3;
export const MAX_ANTECEDENTE_INICIAL = 2;
export const MAX_ANTECEDENTE = 5;
export const MAX_DOR = 6;

export const maxVida = (f: Ficha) => 6 + f.atributos.fisico;
export const maxVidaMontaria = (f: Ficha) => 6 + f.montaria.resistencia;
export const maxMovimentos = (f: Ficha) => 1 + f.atributos.velocidade;
export const maxAcoes = (f: Ficha) => 1 + f.atributos.coragem;
export const custoNivel = (nivel: number) => 6 + nivel * 2;

const soma = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);

export const nomeAlvo = (id: AlvoId) =>
  ATRIBUTOS.find((a) => a.id === id)?.nome ?? ANTECEDENTES.find((a) => a.id === id)?.nome ?? id;

export const ehAtributo = (id: unknown): id is AtributoId => ATRIBUTOS.some((a) => a.id === id);
export const ehAntecedente = (id: unknown): id is AntecedenteId => ANTECEDENTES.some((a) => a.id === id);
export const valorAlvo = (f: Ficha, id: AlvoId) => (ehAtributo(id) ? f.atributos[id] : f.antecedentes[id]);

export type Distribuicao = {
  atributos: Record<AtributoId, number>;
  antecedentes: Record<AntecedenteId, number>;
  potencia: number;
  resistencia: number;
};

export function pontosRestantes(d: Distribuicao) {
  return {
    atributos: PONTOS_ATRIBUTO - soma(d.atributos),
    antecedentes: PONTOS_ANTECEDENTE + d.atributos.intelecto - soma(d.antecedentes),
    montaria: PONTOS_MONTARIA - d.potencia - d.resistencia,
  };
}

export function movimentosDaFicha(f: Ficha): Movimento[] {
  const classe = classePorId(f.classe);
  if (!classe) return [];
  const extras = [...classe.evolucao, ...classe.avancados].filter((m) => f.aprendidos.includes(m.id));
  return [...classe.iniciais, ...extras];
}

/** Movimentos que a ficha pode aprender ao chegar no próximo nível. */
export function movimentosDisponiveis(f: Ficha): Movimento[] {
  const classe = classePorId(f.classe);
  if (!classe) return [];
  const lista = f.nivel + 1 >= 6 ? [...classe.evolucao, ...classe.avancados] : classe.evolucao;
  return lista.filter((m) => !f.aprendidos.includes(m.id) && (!m.exige || f.aprendidos.includes(m.exige)));
}

/* ---------- Dados ---------- */

/**
 * Teste de 2d6 (Esperança + Medo). Com Vantagem/Desvantagem são 3d6 e sai o menor/maior;
 * o livro deixa o jogador escolher qual dado é qual, então o maior vira Esperança.
 * `d6` vem de fora para o servidor usar o gerador seguro dele.
 */
export function resolverTeste(d6: () => number, modo: Modo, valor: number, ajuste: number) {
  let dados = [d6(), d6()];
  let descartado: number | null = null;
  if (modo !== 'normal') {
    const ordem = [...dados, d6()].sort((a, b) => b - a);
    descartado = modo === 'vantagem' ? ordem[2] : ordem[0];
    dados = modo === 'vantagem' ? [ordem[0], ordem[1]] : [ordem[1], ordem[2]];
  }
  const [esperanca, medo] = dados;
  const total = esperanca + medo + valor + ajuste;
  const resultado: Rolagem['resultado'] =
    esperanca === medo
      ? esperanca >= 4
        ? 'triunfo'
        : 'desastre'
      : total >= 10
        ? 'sucesso'
        : total >= 7
          ? 'parcial'
          : 'falha';
  return { dados, descartado, esperanca, medo, total, resultado };
}

/* ---------- Fichas novas ---------- */

const RECURSOS: Record<string, Recurso> = {
  'bolsa-de-truques': { id: 'bolsa-de-truques', nome: 'Bolsa de Truques', usado: 0, max: 3 },
  estentoreo: { id: 'estentoreo', nome: 'Pontos de Comando', usado: 0, max: 2 },
};

/** Garante na ficha os contadores dos movimentos que têm número de usos. */
export function sincronizarRecursos(f: Ficha) {
  for (const m of movimentosDaFicha(f)) {
    const r = RECURSOS[m.id];
    if (r && !f.recursos.some((x) => x.id === r.id)) f.recursos.push({ ...r });
  }
}

export function fichaNova(nome: string, classe: string | null, criacao: boolean): Ficha {
  const f: Ficha = {
    nome,
    conceito: '',
    classe,
    nivel: 1,
    xp: 0,
    criacao,
    atributos: { fisico: 0, velocidade: 0, intelecto: 0, coragem: 0 },
    antecedentes: {
      atencao: 0,
      medicina: 0,
      montaria: 0,
      negocios: 0,
      roubo: 0,
      suor: 0,
      tradicao: 0,
      violencia: 0,
    },
    dor: 0,
    vida: 0,
    movimentosUsados: 0,
    acoesUsadas: 0,
    defesa: 5,
    iniciativa: '',
    esperanca: 0,
    sina: 0,
    aprendidos: [],
    habilidades: '',
    recursos: [],
    itens: [],
    armas: [],
    montaria: { nome: '', potencia: 0, resistencia: 0, fidelidade: 0, dor: 0, vida: 0 },
    anotacoes: '',
    emCena: false,
    pedido: null,
  };
  sincronizarRecursos(f);
  return f;
}

/** A Windlass não tem letras acentuadas: todo texto em título passa por aqui. */
export const semAcento = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...');
