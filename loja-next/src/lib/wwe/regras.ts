import { classePorId, type Habilidade } from './classes';
import { ESCOLHAS, type EscolhasClasse } from './escolhas';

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

/**
 * O que passa pelo mestre. Desligado, o jogador marca e vira um pedido que o mestre aprova ou recusa;
 * ligado, entra direto. Fora daqui o jogador faz sozinho:
 * XP, Esperança, Cartas de Sina, Vida, Dor, usos de Habilidade, tudo da montaria e as anotações.
 */
export const PERMISSOES = [
  { id: 'dinheiro', nome: 'Gastar ou receber dinheiro', dica: 'Cada entrada e saída pede o motivo e vai para o Diário da Mesa.' },
  { id: 'habilidades', nome: 'Marcar Habilidades novas', dica: 'Só as que o nível e os requisitos permitem (nível + 1 no total).' },
  { id: 'inventario', nome: 'Adicionar armas, itens e contatos', dica: 'O que entra, sai ou é trocado vai para o Diário da Mesa.' },
  { id: 'evoluir', nome: 'Subir Perícias, Atributos e Antecedentes', dica: 'Subir de nível com o XP (Atributo e Antecedente da tabela) e treinar Perícias.' },
  { id: 'compras', nome: 'Comprar armas no Grande Catálogo', dica: 'Botão Comprar na aba Dinheiro: o preço sai na hora e a compra vai para o Diário da Mesa.' },
] as const;
export type PermissaoId = (typeof PERMISSOES)[number]['id'];
export type Permissoes = Record<PermissaoId, boolean>;

/** Ações do jogador que dependem do mestre e a permissão de cada uma. */
export const PERMISSAO_DA_ACAO: Record<string, PermissaoId> = {
  itens: 'inventario',
  armas: 'inventario',
  contatos: 'inventario',
  dinheiro: 'dinheiro',
  transferir: 'dinheiro',
  habilidade: 'habilidades',
  pericia: 'evoluir',
  evoluir: 'evoluir',
};

/** Algo que o jogador marcou e espera o mestre. */
export type Pedido = {
  id: number;
  fichaId: string;
  nome: string;
  resumo: string;
  situacao: 'pendente' | 'aprovado' | 'recusado';
  quando: string;
};

export type Item = { nome: string; espaco: string };
export type Arma = { nome: string; espaco: string; dano: string };
export type Recurso = { id: string; nome: string; usado: number; max: number };
/** Perícia treinada; `mestre` = Mestre ★ (+1 e uma Vantagem grátis por sessão). */
export type Pericia = { nome: string; mestre: boolean };
export type Contato = { nome: string; quem: string; deve: string; nivel: number };

/** Dependentes de classe: a Gangue do Chefe e o Companheiro Animal do Combatente. Círculos riscados, como na ficha. */
export type Capanga = { nome: string; dor: number; vida: number };
export type Gangue = {
  lealdade: number;
  /** Círculos de Vida a mais para cada capanga (rótulo durões, Gangue Veterana, Heróis até o Fim). */
  vidaExtra: number;
  capangas: Capanga[];
};
export type Companheiro = { nome: string; especie: string; dor: number; vida: number };

/**
 * Quem o personagem é: escolhido uma vez na criação e travado depois de concluído
 * (só o mestre reabre). Os passos da Trilha continuam sendo marcados durante o jogo.
 */
export type Escolhas = {
  concluida: boolean;
  /** id da Origem. */
  origem: string;
  /** Resposta à pergunta da Origem, quando ela tem uma. */
  origemNota: string;
  instinto: string;
  /** Uma escolha por linha da Aparência. */
  aparencia: string[];
  posses: string[];
  /** Respostas das lacunas da frase da Trilha de Redenção. */
  lacunas: string[];
  /** Passos da Trilha marcados. */
  passos: boolean[];
};

export const escolhasNovas = (): Escolhas => ({
  concluida: false,
  origem: '',
  origemNota: '',
  instinto: '',
  aparencia: [],
  posses: [],
  lacunas: [],
  passos: [],
});

export const escolhasDa = (classe: string | null): EscolhasClasse | null => (classe ? (ESCOLHAS[classe] ?? null) : null);
/**
 * Ficha em montagem: pontos ou escolhas de criação ainda abertos. Nessa fase o Grande Catálogo
 * fica aberto para o jogador gastar os $200 iniciais; fecha quando ele conclui a ficha.
 */
export const emMontagem = (f: Ficha) => f.criacao || !f.escolhas?.concluida;

/** Dinheiro com centavos quando houver ($0,25), sem casas quando for inteiro ($200). */
export const dinheiroTexto = (v: number) => `$${Number.isInteger(v) ? v : v.toFixed(2).replace('.', ',')}`;

/** Lacunas da frase da Trilha ("____"). */
export const lacunasDa = (frase: string) => frase.split(/_{3,}/);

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
  /** Defesa base do livro: 0. Cobertura e Habilidades mudam na hora; aqui fica de −2 a +4. */
  defesa: number;
  esperanca: number;
  sina: number;
  /** Habilidades marcadas (as iniciais da classe são sempre dela). Repetida = escolhida de novo. */
  aprendidos: string[];
  recursos: Recurso[];
  itens: Item[];
  armas: Arma[];
  montaria: { nome: string; potencia: number; resistencia: number; fidelidade: number; dor: number; vida: number };
  dinheiro: number;
  contatos: Contato[];
  gangue: Gangue;
  companheiro: Companheiro;
  anotacoes: string;
  escolhas: Escolhas;
};

export type FichaCompleta = Ficha & { id: string; tipo: 'pj' | 'npc'; segredo?: string };

export type Registro = { id: number; quando: string; secreto: boolean; texto: string };

/** Local de uma entrada no mapa do grupo; x e y em % da imagem. */
export type LocalMapa = { nome: string; x: number | null; y: number | null };

/** Entrada do Diário do grupo: o que o grupo descobriu, escrito por quem estava lá. */
export type EntradaDiario = {
  id: number;
  /** Dia da sessão (AAAA-MM-DD). */
  dia: string;
  titulo: string;
  texto: string;
  npcs: string[];
  local: LocalMapa | null;
  autor: string;
  /** Ficha de quem escreveu; null = mestre. Só o autor e o mestre editam. */
  autorId: string | null;
};

export type Conta = { usuario: string; fichaId: string; temSenha: boolean };

/** Quem pode receber dinheiro numa transferência: nome e tipo, sem o resto da ficha. */
export type Destino = { id: string; nome: string; tipo: 'pj' | 'npc' };

export type EstadoJogador = {
  papel: 'jogador';
  ficha: FichaCompleta;
  /** As outras fichas da mesa (jogadores e NPCs), para transferir dinheiro. */
  destinos: Destino[];
  permissoes: Permissoes;
  diario: EntradaDiario[];
  /** Muda quando o mestre troca o mapa (0 = sem mapa). */
  mapaVersao: number;
  /** Pedidos dele ainda abertos ou respondidos há pouco. */
  pedidos: Pedido[];
  /** Primeiro acesso (ou senha nova do mestre): oferecer a troca de senha. */
  trocarSenha: boolean;
};
export type EstadoMestre = {
  papel: 'mestre';
  fichas: FichaCompleta[];
  permissoes: Permissoes;
  /** Pedidos dos jogadores esperando resposta. */
  pedidos: Pedido[];
  registros: Registro[];
  contas: Conta[];
  diario: EntradaDiario[];
  mapaVersao: number;
};
export type Estado = EstadoJogador | EstadoMestre;

/* ---------- Contas da ficha ---------- */

export const PONTOS_ATRIBUTO = 4;
export const PONTOS_ANTECEDENTE = 4;
export const PONTOS_MONTARIA = 3;
export const MAX_ANTECEDENTE_INICIAL = 2;
/** Livro: um Antecedente vai até 3 (Atributo Aprimorado e subidas de nível). */
export const MAX_ANTECEDENTE = 3;
/** Defesa na ficha: começa em 0 (livro, seção 4). */
export const DEFESA_MIN = -2;
export const DEFESA_MAX = 4;
export const MAX_DOR = 6;

export const maxVida = (f: Ficha) => 6 + f.atributos.fisico + (f.vidaExtra ?? 0);
export const maxVidaMontaria = (f: Ficha) => 6 + f.montaria.resistencia;

/* ---------- Dependentes de classe ---------- */

export const NUM_CAPANGAS = 5;
export const MAX_LEALDADE = 3;
export const MAX_VIDA_EXTRA_CAPANGA = 6;
export const gangueNova = (): Gangue => ({
  lealdade: 1,
  vidaExtra: 0,
  capangas: Array.from({ length: NUM_CAPANGAS }, () => ({ nome: '', dor: 0, vida: 0 })),
});
/** Livro: 2 Círculos de Vida por capanga; Dor como NPC comum (6). */
export const maxVidaCapanga = (f: Ficha) => 2 + f.gangue.vidaExtra;
/** Ficha do Combatente: 6 Vida, +2 com Laços com o Companheiro, +2 com Besta Lendária. */
export const maxVidaCompanheiro = (f: Ficha) =>
  6 + (f.aprendidos.includes('lacos-com-o-companheiro') ? 2 : 0) + (f.aprendidos.includes('besta-lendaria') ? 2 : 0);
/** Qual aba de dependentes a ficha tem. */
export const dependentesDa = (f: Ficha): 'gangue' | 'companheiro' | null =>
  f.classe === 'chefe' ? 'gangue' : f.classe === 'combatente' ? 'companheiro' : null;
export const ESPECIES_COMPANHEIRO = ['Lobo', 'Gavião', 'Cão de caça', 'Coiote'];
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

/** Quantas vezes a ficha tem a Habilidade (as iniciais contam 1). */
export const vezesDa = (f: Ficha, h: Habilidade) =>
  (h.inicial ? 1 : 0) + f.aprendidos.filter((id) => id === h.id).length;

/** Habilidades que a ficha tem, na ordem da ficha da classe. */
export function habilidadesDaFicha(f: Ficha): Habilidade[] {
  return (classePorId(f.classe)?.habilidades ?? []).filter((h) => vezesDa(f, h) > 0);
}

/** Livro: começa com as iniciais, a da Origem e mais 1; ganha 1 a cada nível. */
/** A Habilidade que a Origem deu (não conta nas escolhas do jogador). */
export const habilidadeDaOrigem = (f: Ficha): string | null =>
  escolhasDa(f.classe)?.origens.find((o) => o.id === f.escolhas.origem)?.habilidade ?? null;

/** Habilidades que o jogador escolheu: as marcadas, menos a da Origem. */
export function escolhidas(f: Ficha): string[] {
  const lista = [...f.aprendidos];
  const daOrigem = habilidadeDaOrigem(f);
  const i = daOrigem ? lista.indexOf(daOrigem) : -1;
  if (i >= 0) lista.splice(i, 1);
  return lista;
}

/** Livro: 1 escolhida na criação e mais 1 a cada nível (a da Origem vem por fora). */
export const vagasHabilidade = (f: Ficha) => f.nivel - escolhidas(f).length;

/** Perícias da criação: 2 para todos, 3 para o Estudioso. Entram sem pedir ao mestre. */
export const periciasIniciais = (f: Ficha) => (f.classe === 'estudioso' ? 3 : 2);
export const periciasLivresDaCriacao = (f: Ficha) =>
  f.nivel === 1 ? Math.max(0, periciasIniciais(f) - f.pericias.length) : 0;

/** A Habilidade da criação da ficha (nível 1, nenhuma escolhida ainda) entra sem pedir ao mestre. */
export const escolhaLivreDaCriacao = (f: Ficha) => f.nivel === 1 && escolhidas(f).length === 0;

/** Por que o jogador ainda não pode marcar esta Habilidade (null = pode). */
export function bloqueioHabilidade(f: Ficha, h: Habilidade): string | null {
  if (vezesDa(f, h) >= h.vezes) return h.vezes > 1 ? `Já escolhida ${h.vezes} vezes.` : 'Já marcada.';
  if (f.nivel < h.nivel) return `Exige nível ${h.nivel}.`;
  const classe = classePorId(f.classe);
  if (h.exige.length) {
    const tem = h.exige.some((id) => {
      const x = classe?.habilidades.find((y) => y.id === id);
      return !!x && vezesDa(f, x) > 0;
    });
    if (!tem) return `Exige ${h.requisito}.`;
  }
  if (vagasHabilidade(f) <= 0) return 'Sem vaga: suba de nível para marcar outra.';
  return null;
}

/** Nomes antigos, ainda usados nas telas. */
export const movimentosDaFicha = habilidadesDaFicha;

/* ---------- Fichas novas ---------- */

const RECURSOS: Record<string, Recurso> = {
  'bolsa-de-truques': { id: 'bolsa-de-truques', nome: 'Bolsa de Truques', usado: 0, max: 3 },
  estentoreo: { id: 'estentoreo', nome: 'Pontos de Comando', usado: 0, max: 2 },
};

/** Garante na ficha os contadores dos movimentos que têm número de usos. */
export function sincronizarRecursos(f: Ficha) {
  for (const m of habilidadesDaFicha(f)) {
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
    defesa: 0,
    esperanca: 0,
    sina: 0,
    aprendidos: [],
    recursos: [],
    itens: [],
    armas: [],
    montaria: { nome: '', potencia: 0, resistencia: 0, fidelidade: 0, dor: 0, vida: 0 },
    dinheiro: 200,
    contatos: [],
    gangue: gangueNova(),
    companheiro: { nome: '', especie: '', dor: 0, vida: 0 },
    anotacoes: '',
    escolhas: escolhasNovas(),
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

/** Confere as escolhas antes de travar: devolve o motivo do problema, ou null se estão completas. */
export function problemaEscolhas(f: Ficha, e: Escolhas): string | null {
  const c = escolhasDa(f.classe);
  if (!c) return 'Esta ficha não tem classe.';
  const origem = c.origens.find((o) => o.id === e.origem);
  if (!origem) return 'Escolha a Origem.';
  if (origem.pergunta && !e.origemNota.trim()) return 'Responda a pergunta da sua Origem.';
  if (!e.instinto.trim()) return 'Escolha o Instinto.';
  if (!c.instintoLivre && !c.instintos.some((i) => i.nome === e.instinto)) return 'Instinto inválido.';
  if (e.aparencia.length !== c.aparencia.length || e.aparencia.some((a) => !a.trim()))
    return 'Escolha uma Aparência em cada linha.';
  if (e.posses.length !== c.possesQtd || e.posses.some((p) => !c.posses.some((x) => x.nome === p)))
    return `Escolha ${c.possesQtd} Posses Especiais.`;
  if (new Set(e.posses).size !== e.posses.length) return 'Escolha Posses diferentes.';
  const lacunas = lacunasDa(c.trilha.frase).length - 1;
  if (e.lacunas.length !== lacunas || e.lacunas.some((l) => !l.trim())) return 'Complete a frase da Trilha de Redenção.';
  return null;
}
