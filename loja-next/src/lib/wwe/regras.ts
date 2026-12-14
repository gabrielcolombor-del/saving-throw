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

/** Perícias da época das ferrovias (livro revisado, seção 2, Passo 4b). */
export const PERICIAS = [
  { grupo: 'Armas', nomes: ['Armas Curtas', 'Armas Longas', 'Espingardas', 'Armas Brancas', 'Arco e Arremesso', 'Dinamite e Pólvora'] },
  { grupo: 'Ferrovia e progresso', nomes: ['Locomotivas e Caldeiras', 'Construção de Ferrovias', 'Telégrafo e Código Morse', 'Fotografia'] },
  { grupo: 'Ofícios do Oeste', nomes: ['Condução de Gado', 'Doma de Cavalos', 'Mineração e Garimpo', 'Caça e Peles', 'Barcos a Vapor'] },
  { grupo: 'Cidade e sociedade', nomes: ['Bancos e Títulos', 'Lei e Recompensas', 'Jogos de Azar', 'Falsificação', 'Remédios e Químicos'] },
] as const;
export const TODAS_PERICIAS: readonly string[] = PERICIAS.flatMap((g) => g.nomes);

/** Nível do contato: até onde ele vai por você. */
export const NIVEIS_CONTATO = [
  ['Conhecido', 'Passa informação simples, mas cobra por qualquer favor.'],
  ['Amigo', 'Ajuda com favores pequenos e corre riscos pequenos por você.'],
  ['Leal', 'Arrisca a pele, esconde você da lei, empresta o que tem.'],
] as const;

/** O que os jogadores podem fazer sozinhos; o mestre liga e desliga cada uma. */
export const PERMISSOES = [
  { id: 'condicoes', nome: 'Marcar dor, vida e recursos', dica: 'Círculos de dor e vida, montaria e usos de habilidade.' },
  { id: 'pontos', nome: 'Anotar Esperança, Cartas de Sina e XP', dica: 'Os dados rolam na mesa; aqui cada um anota o que ganhou ou gastou.' },
  { id: 'inventario', nome: 'Editar itens, armas e anotações', dica: 'Inclui nome, conceito e nome da montaria.' },
  { id: 'evoluir', nome: 'Subir de nível com XP', dica: 'O sistema cobra o XP e só libera movimentos válidos.' },
] as const;
export type PermissaoId = (typeof PERMISSOES)[number]['id'];
export type Permissoes = Record<PermissaoId, boolean>;

export type Item = { nome: string; espaco: string };
export type Arma = { nome: string; espaco: string; dano: string };
export type Recurso = { id: string; nome: string; usado: number; max: number };
/** Perícia treinada; `mestre` = Mestre ★ (+1 e uma Vantagem grátis por sessão). */
export type Pericia = { nome: string; mestre: boolean };
export type Contato = { nome: string; quem: string; deve: string; nivel: number };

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
  pericias: Pericia[];
  /** Círculos de Vida ganhos ao subir de nível (somam aos 6 + Físico). */
  vidaExtra: number;
  /** Círculos riscados (não os restantes), como na ficha de papel */
  dor: number;
  vida: number;
  defesa: number;
  esperanca: number;
  sina: number;
  /** Movimentos aprendidos ao evoluir; os iniciais da classe são sempre dela */
  aprendidos: string[];
  habilidades: string;
  recursos: Recurso[];
  itens: Item[];
  armas: Arma[];
  montaria: { nome: string; potencia: number; resistencia: number; fidelidade: number; dor: number; vida: number };
  dinheiro: number;
  contatos: Contato[];
  anotacoes: string;
};

export type FichaCompleta = Ficha & { id: string; tipo: 'pj' | 'npc'; segredo?: string };

export type Registro = { id: number; quando: string; secreto: boolean; texto: string };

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
  permissoes: Permissoes;
  registros: Registro[];
  contas: Conta[];
};
export type Estado = EstadoJogador | EstadoMestre;

/* ---------- Contas da ficha ---------- */

export const PONTOS_ATRIBUTO = 4;
export const PONTOS_ANTECEDENTE = 4;
export const PONTOS_MONTARIA = 3;
export const MAX_ANTECEDENTE_INICIAL = 2;
export const MAX_ANTECEDENTE = 5;
export const MAX_DOR = 6;

export const maxVida = (f: Ficha) => 6 + f.atributos.fisico + (f.vidaExtra ?? 0);
export const maxVidaMontaria = (f: Ficha) => 6 + f.montaria.resistencia;
export const maxMovimentos = (f: Ficha) => 1 + f.atributos.velocidade;
export const maxAcoes = (f: Ficha) => 1 + f.atributos.coragem;
/** XP para sair do nível atual (livro, seção 8). Ao subir, o XP volta a 0. */
export const custoNivel = (nivel: number) => 10 * nivel;
export const NIVEL_AVANCADAS = 5;

/** O que se ganha ao chegar em cada nível, além de 1 Habilidade (tabela da seção 8). */
export function bonusDoNivel(novo: number) {
  const vida = novo === 6 ? 'tres' : [2, 4, 5].includes(novo) ? 'fisico' : null;
  const atributo = novo >= 3 && novo <= 6 ? 1 : 0;
  const antecedente = novo === 2 || novo >= 7 ? 1 : 0;
  return { vida, atributo, antecedente } as const;
}
export const vidaGanha = (f: Ficha, novo: number) => {
  const v = bonusDoNivel(novo).vida;
  return v === 'tres' ? 3 : v === 'fisico' ? Math.max(1, f.atributos.fisico) : 0;
};
export function descreverBonus(f: Ficha, novo: number) {
  const b = bonusDoNivel(novo);
  const partes = [];
  const vida = vidaGanha(f, novo);
  if (vida) partes.push(`+${vida} Círculo${vida > 1 ? 's' : ''} de Vida`);
  if (b.atributo) partes.push('+1 ponto de Atributo');
  if (b.antecedente) partes.push('+1 ponto de Antecedente');
  partes.push('1 Habilidade nova');
  return partes.join(', ');
}

const soma = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);

export const ehAtributo = (id: unknown): id is AtributoId => ATRIBUTOS.some((a) => a.id === id);
export const ehAntecedente = (id: unknown): id is AntecedenteId => ANTECEDENTES.some((a) => a.id === id);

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
  const lista = f.nivel + 1 >= NIVEL_AVANCADAS ? [...classe.evolucao, ...classe.avancados] : classe.evolucao;
  return lista.filter((m) => !f.aprendidos.includes(m.id) && (!m.exige || f.aprendidos.includes(m.exige)));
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
    pericias: [],
    vidaExtra: 0,
    dor: 0,
    vida: 0,
    defesa: 5,
    esperanca: 0,
    sina: 0,
    aprendidos: [],
    habilidades: '',
    recursos: [],
    itens: [],
    armas: [],
    montaria: { nome: '', potencia: 0, resistencia: 0, fidelidade: 0, dor: 0, vida: 0 },
    dinheiro: 200,
    contatos: [],
    anotacoes: '',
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
