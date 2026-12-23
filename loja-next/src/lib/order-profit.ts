/**
 * Cálculo de custo e lucro de um pedido de impressão 3D (resina ou filamento). Usado pelo painel (prévia ao vivo)
 * e pela rota de vendas (recalcula ao salvar, para o lucro gravado não depender do navegador).
 */

export type Porte = 'medio' | 'grande' | 'enorme' | 'imenso';

/** Altura padrão e quantas cabem numa impressão da Photon Mono 4 (~153 x 87 mm), pelo tamanho da base. */
export const PORTES: Record<Porte, { label: string; altura: number; porMesa: number }> = {
  medio: { label: 'Médio (base 25 mm)', altura: 35, porMesa: 10 },
  grande: { label: 'Grande (base 50 mm)', altura: 50, porMesa: 2 },
  enorme: { label: 'Enorme (base 75 mm)', altura: 70, porMesa: 1 },
  imenso: { label: 'Imenso (base 100 mm+)', altura: 120, porMesa: 1 },
};

/** Resina (Photon Mono 4) ou filamento (Bambu A1 / K1 SE). */
export type Material = 'resina' | 'filamento';
/** Tipo do item na venda: impressão em resina, em filamento, ou outro (escudo, MDF, encomenda) com custo digitado. */
export type ItemTipo = Material | 'outro';

export type OrderItem = {
  nome: string;
  /** Tipo deste item: um pedido pode misturar resina, filamento e outros produtos. */
  material: ItemTipo;
  /** Item fora do catálogo do site (nome livre). A rota de vendas marca pelo nome. */
  personalizado: boolean;
  porte: Porte;
  alturaMm: number;
  /**
   * Peso da peça (g). Resina: peso da miniatura sem suportes; o custo usa esse peso x FATOR_SUPORTES.
   * Filamento: peso que o fatiador mostra (já com suportes), usado direto.
   */
  resinaG: number;
  quantidade: number;
  precoUnit: number;
  /** Custo extra por peça: pintura, caixa especial etc. */
  extra: number;
  /** Só no tipo "outro": custo de fabricação por unidade, digitado. */
  custoUnit: number;
};

export type OrderCosts = {
  /** Material padrão dos itens que não dizem o seu (vendas antigas, com um material só). */
  material: Material;
  resinaKg: number;
  filamentoKg: number;
  embalagem: number;
  energiaPorImpressao: number;
  trabalhoPorImpressao: number;
  trabalhoPorPeca: number;
  /** Quantas impressões este pedido usou. */
  impressoes: number;
  /** Total de peças nessas impressões, contando outros pedidos que foram juntos. */
  pecasNasImpressoes: number;
  /** Frete pago por você (frete grátis, envio por conta da loja). */
  frete: number;
  /** Comissão do marketplace, em % da receita. */
  taxaPct: number;
  desconto: number;
};

export const DEFAULT_COSTS: Omit<OrderCosts, 'impressoes' | 'pecasNasImpressoes'> = {
  material: 'resina',
  resinaKg: 150,
  filamentoKg: 80,
  embalagem: 3,
  energiaPorImpressao: 1,
  // Impressão e acabamento somados ficam no custo por peça; o campo por impressão não é mais usado no painel.
  trabalhoPorImpressao: 0,
  trabalhoPorPeca: 4,
  frete: 0,
  taxaPct: 0,
  desconto: 0,
};

/** Pedidos a partir deste valor têm frete grátis por conta da loja. */
export const FRETE_GRATIS_A_PARTIR = 149;

/** Suportes: a resina gasta é 170% do peso da miniatura (peso x 1,7; uma mini de 10 g conta 17 g). */
export const FATOR_SUPORTES = 1.7;

/** Resina gasta com os suportes, a partir do peso da miniatura sozinha. */
export const resinaComSuportes = (pesoMiniG: number) => pesoMiniG * FATOR_SUPORTES;

const REF_ALTURA = 70; // Remorhaz: 70 mm...
const REF_RESINA_G = 45; // ...e 45 g com suportes (miniatura oca, parede de 2,1 mm)

/** Peso estimado da miniatura (g, sem suportes) pela altura: cresce com o quadrado da altura, como a superfície. */
export function estimateResinG(alturaMm: number): number {
  const h = Math.max(0, Number(alturaMm) || 0);
  return Math.round((REF_RESINA_G / FATOR_SUPORTES) * (h / REF_ALTURA) ** 2 * 10) / 10;
}

/** Porte sugerido pela altura da descrição do produto. */
export function porteFromAltura(alturaMm: number): Porte {
  if (alturaMm <= 40) return 'medio';
  if (alturaMm <= 60) return 'grande';
  if (alturaMm <= 100) return 'enorme';
  return 'imenso';
}

export type OrderResult = {
  pecas: number;
  /** Peças de resina ou filamento (sem os itens "outro"). */
  pecasImpressas: number;
  receitaBruta: number;
  receita: number;
  custos: {
    /** Resina gasta (com suportes). */
    resina: number;
    /** Filamento gasto. */
    filamento: number;
    /** Custo digitado dos itens do tipo "outro". */
    outros: number;
    impressao: number;
    trabalhoPecas: number;
    extras: number;
    embalagem: number;
    frete: number;
    taxa: number;
  };
  custoTotal: number;
  lucro: number;
  margem: number;
  freteGratis: boolean;
};

const n = (v: unknown, min = 0) => {
  const x = Number(v);
  return Number.isFinite(x) ? Math.max(min, x) : min;
};
const money = (v: number) => Math.round(v * 100) / 100;

/** Limpa os números vindos do formulário (negativos e valores inválidos viram 0). */
export function sanitizeOrder(rawItems: unknown, rawCosts: unknown): { items: OrderItem[]; costs: OrderCosts } {
  const list = Array.isArray(rawItems) ? rawItems.slice(0, 50) : [];
  const c = (rawCosts ?? {}) as Record<string, unknown>;
  const materialPadrao: Material = c.material === 'filamento' ? 'filamento' : 'resina';
  const items: OrderItem[] = list.map((raw) => {
    const i = (raw ?? {}) as Record<string, unknown>;
    const porte = (Object.keys(PORTES) as Porte[]).includes(i.porte as Porte) ? (i.porte as Porte) : 'medio';
    return {
      nome: String(i.nome ?? '').trim().slice(0, 120),
      material: i.material === 'filamento' || i.material === 'resina' || i.material === 'outro' ? i.material : materialPadrao,
      personalizado: i.personalizado === true,
      porte,
      alturaMm: n(i.alturaMm),
      resinaG: n(i.resinaG),
      quantidade: Math.max(1, Math.round(n(i.quantidade, 1))),
      precoUnit: n(i.precoUnit),
      extra: n(i.extra),
      custoUnit: n(i.custoUnit),
    };
  });
  const pecasImpressas = items.filter((i) => i.material !== 'outro').reduce((s, i) => s + i.quantidade, 0);
  const costs: OrderCosts = {
    material: materialPadrao,
    resinaKg: n(c.resinaKg ?? DEFAULT_COSTS.resinaKg),
    filamentoKg: n(c.filamentoKg ?? DEFAULT_COSTS.filamentoKg),
    embalagem: n(c.embalagem ?? DEFAULT_COSTS.embalagem),
    energiaPorImpressao: n(c.energiaPorImpressao ?? DEFAULT_COSTS.energiaPorImpressao),
    trabalhoPorImpressao: n(c.trabalhoPorImpressao ?? DEFAULT_COSTS.trabalhoPorImpressao),
    trabalhoPorPeca: n(c.trabalhoPorPeca ?? DEFAULT_COSTS.trabalhoPorPeca),
    impressoes: Math.max(1, Math.round(n(c.impressoes, 1))),
    // Nunca menos que as peças do próprio pedido.
    pecasNasImpressoes: Math.max(pecasImpressas, Math.round(n(c.pecasNasImpressoes))),
    frete: n(c.frete),
    taxaPct: Math.min(100, n(c.taxaPct)),
    desconto: n(c.desconto),
  };
  return { items, costs };
}

export function computeOrder(items: OrderItem[], costs: OrderCosts): OrderResult {
  const pecas = items.reduce((s, i) => s + i.quantidade, 0);
  const receitaBruta = items.reduce((s, i) => s + i.quantidade * i.precoUnit, 0);
  const receita = Math.max(0, receitaBruta - costs.desconto);

  // Cada item paga o seu material: resina conta os suportes (170%); filamento usa o peso do fatiador.
  const gramasResina = items.filter((i) => i.material === 'resina').reduce((s, i) => s + i.quantidade * resinaComSuportes(i.resinaG), 0);
  const gramasFilamento = items.filter((i) => i.material === 'filamento').reduce((s, i) => s + i.quantidade * i.resinaG, 0);
  const resina = gramasResina * (costs.resinaKg / 1000);
  const filamento = gramasFilamento * (costs.filamentoKg / 1000);
  // Energia e trabalho valem só para as peças impressas; itens "outro" já trazem o custo digitado.
  const impressas = items.filter((i) => i.material !== 'outro');
  const pecasImpressas = impressas.reduce((s, i) => s + i.quantidade, 0);
  // Energia da impressão é dividida entre todas as peças que estavam na mesa.
  const pecasNaMesa = Math.max(pecasImpressas, costs.pecasNasImpressoes, 1);
  const impressao = pecasImpressas > 0
    ? costs.impressoes * (costs.energiaPorImpressao + costs.trabalhoPorImpressao) * (pecasImpressas / pecasNaMesa)
    : 0;
  const trabalhoPecas = pecasImpressas * costs.trabalhoPorPeca;
  const extras = impressas.reduce((s, i) => s + i.quantidade * i.extra, 0);
  const outros = items.filter((i) => i.material === 'outro').reduce((s, i) => s + i.quantidade * i.custoUnit, 0);
  const embalagem = pecas > 0 ? costs.embalagem : 0;
  const taxa = receita * (costs.taxaPct / 100);

  const parts = {
    resina: money(resina),
    filamento: money(filamento),
    outros: money(outros),
    impressao: money(impressao),
    trabalhoPecas: money(trabalhoPecas),
    extras: money(extras),
    embalagem: money(embalagem),
    frete: money(costs.frete),
    taxa: money(taxa),
  };
  const custoTotal = money(Object.values(parts).reduce((s, v) => s + v, 0));
  const lucro = money(receita - custoTotal);
  return {
    pecas,
    pecasImpressas,
    receitaBruta: money(receitaBruta),
    receita: money(receita),
    custos: parts,
    custoTotal,
    lucro,
    margem: receita > 0 ? lucro / receita : 0,
    freteGratis: receita >= FRETE_GRATIS_A_PARTIR,
  };
}
