/*
 * Armas do Grande Catálogo (livro de regras revisado, seção 12, adaptado de Sacramento p. 52-65).
 * O preço é o máximo da faixa do livro: é o que se paga na loja. Barganha e preço de cidade
 * pequena ficam com o mestre, pelo botão de Dinheiro.
 */

export type ArmaCatalogo = {
  id: string;
  nome: string;
  preco: number;
  dano: string;
  /** Espaço na ficha: linhas da mochila, ou onde vai (coldre, bainha). */
  espaco: string;
  balas?: number;
  recarga?: string;
  nota?: string;
  especial?: boolean;
};

export const ARMAS_CATALOGO: readonly ArmaCatalogo[] = [
  { id: 'revolver', nome: 'Revólver', preco: 25, dano: '1 Vida', espaco: '1', balas: 6, recarga: '2 Ações' },
  { id: 'fuzil', nome: 'Fuzil', preco: 40, dano: '3 Vida', espaco: '3', balas: 5, recarga: '2 Ações' },
  { id: 'espingarda', nome: 'Espingarda', preco: 40, dano: '2 Vida perto, 1 longe', espaco: '2', balas: 2, recarga: '1 Ação' },
  { id: 'garrucha', nome: 'Garrucha', preco: 20, dano: '2 Vida (só perto)', espaco: '1', balas: 1, recarga: '2 Ações' },
  { id: 'arco', nome: 'Arco', preco: 25, dano: '1 Vida', espaco: '2', balas: 1, recarga: '1 Ação' },
  { id: 'zarabatana', nome: 'Zarabatana', preco: 10, dano: '1 Dor + veneno', espaco: '1', balas: 1, recarga: '1 Ação' },
  { id: 'estilingue', nome: 'Estilingue', preco: 5, dano: '2 Dor', espaco: '½', balas: 1, recarga: '1 Ação' },
  { id: 'boleadeira', nome: 'Boleadeira', preco: 1, dano: '3 Dor', espaco: '½' },
  { id: 'faca', nome: 'Faca', preco: 5, dano: '3 Dor', espaco: 'coldre' },
  { id: 'sabre', nome: 'Sabre', preco: 25, dano: '1 Vida', espaco: 'bainha' },
  { id: 'lanca', nome: 'Lança', preco: 25, dano: '1 Vida', espaco: '2' },
  { id: 'machadinha', nome: 'Machadinha', preco: 10, dano: '1 Vida', espaco: '1' },
  { id: 'machado-lenha', nome: 'Machado de lenha', preco: 2, dano: '2 Vida', espaco: '2' },
  { id: 'martelo', nome: 'Martelo de mão', preco: 10, dano: '1 Vida', espaco: '1' },
  {
    id: 'cano-serrado',
    nome: 'Espingarda de cano serrado',
    preco: 150,
    dano: '3 Vida',
    espaco: '2',
    balas: 2,
    recarga: '2 Ações',
    nota: 'Cabe num coldre.',
    especial: true,
  },
  { id: 'derringer', nome: 'Derringer', preco: 300, dano: '1 Vida', espaco: '½', balas: 2, recarga: '1 Ação', nota: 'Fácil de esconder.', especial: true },
  {
    id: 'pistola-automatica',
    nome: 'Pistola automática',
    preco: 2000,
    dano: '1 Vida',
    espaco: '1',
    balas: 11,
    recarga: '2 Ações',
    nota: '+1 tiro por Ação.',
    especial: true,
  },
  {
    id: 'carabina-repeticao',
    nome: 'Carabina de repetição',
    preco: 2000,
    dano: '2 Vida',
    espaco: '2',
    balas: 7,
    recarga: '2 Ações',
    nota: 'Na 1ª Ação do turno, 1 tiro extra com −1.',
    especial: true,
  },
  { id: 'magnum', nome: 'Magnum de cano alongado', preco: 4000, dano: '2 Vida', espaco: '1', balas: 6, recarga: '2 Ações', especial: true },
  { id: 'mauser', nome: 'Mauser C69', preco: 4000, dano: '1 Vida', espaco: '1', balas: 15, recarga: '1 Ação', especial: true },
  {
    id: 'dinamite',
    nome: 'Dinamite',
    preco: 40,
    dano: '5 Vida',
    espaco: '½',
    recarga: '3 Ações',
    nota: 'Explosão de 1,5 m. Acender: 1 Movimento + 1 Ação.',
    especial: true,
  },
];

export const armaDoCatalogo = (id: unknown) => ARMAS_CATALOGO.find((a) => a.id === id);
