/*
 * O Grande Catálogo inteiro (livro de regras, seção 12, adaptado de Sacramento p. 52-65).
 * Gerado por WWE/artefato/gerar_site.py: ao mudar o livro, gere de novo.
 * `preco` é o máximo da faixa (o que se paga na primeira compra); null = não se vende.
 */

export type ItemCatalogo = {
  id: string;
  categoria: string;
  grupo: string;
  nome: string;
  precoTexto: string;
  preco: number | null;
  espaco: string;
  detalhe: string;
  /** Só nas armas: vai para a lista de Armas da ficha com este dano. */
  dano?: string;
};

export const GRANDE_CATALOGO: readonly ItemCatalogo[] = [
 {
  "id": "armas-revolver",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Revólver",
  "precoTexto": "$15-25",
  "preco": 25,
  "espaco": "1",
  "detalhe": "Balas: 6 · Recarga: 2 Ações · Dano: 1 Vida",
  "dano": "1 Vida"
 },
 {
  "id": "armas-fuzil",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Fuzil",
  "precoTexto": "$25-40",
  "preco": 40,
  "espaco": "3",
  "detalhe": "Balas: 5 · Recarga: 2 Ações · Dano: 3 Vida",
  "dano": "3 Vida"
 },
 {
  "id": "armas-espingarda",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Espingarda",
  "precoTexto": "$25-40",
  "preco": 40,
  "espaco": "2",
  "detalhe": "Balas: 2 · Recarga: 1 Ação · Dano: 2 Vida perto, 1 Vida longe",
  "dano": "2 Vida perto, 1 Vida longe"
 },
 {
  "id": "armas-garrucha",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Garrucha",
  "precoTexto": "$10-20",
  "preco": 20,
  "espaco": "1",
  "detalhe": "Balas: 1 · Recarga: 2 Ações · Dano: 2 Vida (só perto)",
  "dano": "2 Vida (só perto)"
 },
 {
  "id": "armas-arco",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Arco",
  "precoTexto": "$25",
  "preco": 25,
  "espaco": "2",
  "detalhe": "Balas: 1 · Recarga: 1 Ação · Dano: 1 Vida",
  "dano": "1 Vida"
 },
 {
  "id": "armas-zarabatana",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Zarabatana",
  "precoTexto": "$3-10",
  "preco": 10,
  "espaco": "1",
  "detalhe": "Balas: 1 · Recarga: 1 Ação · Dano: 1 Dor + veneno",
  "dano": "1 Dor + veneno"
 },
 {
  "id": "armas-estilingue",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Estilingue",
  "precoTexto": "$1-5",
  "preco": 5,
  "espaco": "½",
  "detalhe": "Balas: 1 · Recarga: 1 Ação · Dano: 2 Dor",
  "dano": "2 Dor"
 },
 {
  "id": "armas-boleadeira",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Boleadeira",
  "precoTexto": "$1",
  "preco": 1,
  "espaco": "½",
  "detalhe": "Dano: 3 Dor",
  "dano": "3 Dor"
 },
 {
  "id": "armas-faca",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Faca",
  "precoTexto": "$1-5",
  "preco": 5,
  "espaco": "coldre",
  "detalhe": "Dano: 3 Dor",
  "dano": "3 Dor"
 },
 {
  "id": "armas-sabre",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Sabre",
  "precoTexto": "$5-25",
  "preco": 25,
  "espaco": "bainha",
  "detalhe": "Dano: 1 Vida",
  "dano": "1 Vida"
 },
 {
  "id": "armas-lanca",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Lança",
  "precoTexto": "$15-25",
  "preco": 25,
  "espaco": "2",
  "detalhe": "Dano: 1 Vida",
  "dano": "1 Vida"
 },
 {
  "id": "armas-machadinha",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Machadinha",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "1",
  "detalhe": "Dano: 1 Vida",
  "dano": "1 Vida"
 },
 {
  "id": "armas-machado-de-lenha",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Machado de lenha",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "2",
  "detalhe": "Dano: 2 Vida",
  "dano": "2 Vida"
 },
 {
  "id": "armas-martelo-de-mao",
  "categoria": "Armas",
  "grupo": "",
  "nome": "Martelo de mão",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "1",
  "detalhe": "Dano: 1 Vida",
  "dano": "1 Vida"
 },
 {
  "id": "armas-especiais-pistola-automatica",
  "categoria": "Armas especiais",
  "grupo": "",
  "nome": "Pistola automática",
  "precoTexto": "$1000-2000",
  "preco": 2000,
  "espaco": "—",
  "detalhe": "Balas: 11 · Recarga: 2 Ações · Dano: 1 Vida · Especial: +1 tiro por Ação.",
  "dano": "1 Vida"
 },
 {
  "id": "armas-especiais-magnum-de-cano-alongado",
  "categoria": "Armas especiais",
  "grupo": "",
  "nome": "Magnum de cano alongado",
  "precoTexto": "$2000-4000",
  "preco": 4000,
  "espaco": "—",
  "detalhe": "Balas: 6 · Recarga: 2 Ações · Dano: 2 Vida",
  "dano": "2 Vida"
 },
 {
  "id": "armas-especiais-mauser-c69",
  "categoria": "Armas especiais",
  "grupo": "",
  "nome": "Mauser C69",
  "precoTexto": "$2000-4000",
  "preco": 4000,
  "espaco": "—",
  "detalhe": "Balas: 15 · Recarga: 1 Ação · Dano: 1 Vida",
  "dano": "1 Vida"
 },
 {
  "id": "armas-especiais-carabina-de-repeticao",
  "categoria": "Armas especiais",
  "grupo": "",
  "nome": "Carabina de repetição",
  "precoTexto": "$1000-2000",
  "preco": 2000,
  "espaco": "—",
  "detalhe": "Balas: 7 · Recarga: 2 Ações · Dano: 2 Vida · Especial: Na 1ª Ação do turno, 1 tiro extra com −1. Ocupa 2.",
  "dano": "2 Vida"
 },
 {
  "id": "armas-especiais-derringer",
  "categoria": "Armas especiais",
  "grupo": "",
  "nome": "Derringer",
  "precoTexto": "$300",
  "preco": 300,
  "espaco": "—",
  "detalhe": "Balas: 2 · Recarga: 1 Ação · Dano: 1 Vida · Especial: Fácil de esconder.",
  "dano": "1 Vida"
 },
 {
  "id": "armas-especiais-espingarda-de-cano-serrado",
  "categoria": "Armas especiais",
  "grupo": "",
  "nome": "Espingarda de cano serrado",
  "precoTexto": "$50-150",
  "preco": 150,
  "espaco": "—",
  "detalhe": "Balas: 2 · Recarga: 2 Ações · Dano: 3 Vida · Especial: Cabe num coldre. Ocupa 2.",
  "dano": "3 Vida"
 },
 {
  "id": "armas-especiais-dinamite-tnt",
  "categoria": "Armas especiais",
  "grupo": "",
  "nome": "Dinamite / TNT",
  "precoTexto": "$30-40",
  "preco": 40,
  "espaco": "—",
  "detalhe": "Recarga: 3 Ações · Dano: 5 Vida · Especial: Explosão de 1,5 m. Ocupa ½.",
  "dano": "5 Vida"
 },
 {
  "id": "armas-especiais-canhao-de-cavalaria",
  "categoria": "Armas especiais",
  "grupo": "",
  "nome": "Canhão de cavalaria",
  "precoTexto": "não se vende",
  "preco": null,
  "espaco": "—",
  "detalhe": "Balas: 1 · Recarga: 2 turnos · Dano: 6 Vida · Especial: Área de 3 m; quem atira faz um Teste de Violência em vez de rolar contra a Defesa; se falhar, o tiro cai a 3 m numa direção aleatória.",
  "dano": "6 Vida"
 },
 {
  "id": "armas-especiais-metralhadora-montada",
  "categoria": "Armas especiais",
  "grupo": "",
  "nome": "Metralhadora montada",
  "precoTexto": "não se vende",
  "preco": null,
  "espaco": "—",
  "detalhe": "Recarga: 2 turnos · Dano: 3 Vida · Especial: Por Ação ou Movimento gasto; acerta todos na linha.",
  "dano": "3 Vida"
 },
 {
  "id": "acessorios-e-municao-coldre-de-revolver",
  "categoria": "Acessórios e munição",
  "grupo": "",
  "nome": "Coldre de revólver",
  "precoTexto": "$4-15",
  "preco": 15,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "acessorios-e-municao-coldre-de-ombro",
  "categoria": "Acessórios e munição",
  "grupo": "",
  "nome": "Coldre de ombro",
  "precoTexto": "$20",
  "preco": 20,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "acessorios-e-municao-bandoleira-ate-12-projeteis-ou-um-rifle",
  "categoria": "Acessórios e munição",
  "grupo": "",
  "nome": "Bandoleira (até 12 projéteis ou um rifle)",
  "precoTexto": "$5-20",
  "preco": 20,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "acessorios-e-municao-cinturao-de-balas-36",
  "categoria": "Acessórios e munição",
  "grupo": "",
  "nome": "Cinturão de balas (36)",
  "precoTexto": "$15",
  "preco": 15,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "acessorios-e-municao-bainha",
  "categoria": "Acessórios e munição",
  "grupo": "",
  "nome": "Bainha",
  "precoTexto": "$3-10",
  "preco": 10,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "acessorios-e-municao-faca-de-caca",
  "categoria": "Acessórios e munição",
  "grupo": "",
  "nome": "Faca de caça",
  "precoTexto": "$3",
  "preco": 3,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "acessorios-e-municao-municao-de-revolver-12",
  "categoria": "Acessórios e munição",
  "grupo": "",
  "nome": "Munição de revólver (12)",
  "precoTexto": "$3-8",
  "preco": 8,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "acessorios-e-municao-municao-de-espingarda-6",
  "categoria": "Acessórios e munição",
  "grupo": "",
  "nome": "Munição de espingarda (6)",
  "precoTexto": "$7-10",
  "preco": 10,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "acessorios-e-municao-municao-de-fuzil-6",
  "categoria": "Acessórios e munição",
  "grupo": "",
  "nome": "Munição de fuzil (6)",
  "precoTexto": "$6-12",
  "preco": 12,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "protecao-sobretudo",
  "categoria": "Proteção",
  "grupo": "",
  "nome": "Sobretudo",
  "precoTexto": "$50-70",
  "preco": 70,
  "espaco": "—",
  "detalhe": "Redução: 1 · Limite: 2 · Penalidade: −1 Ação"
 },
 {
  "id": "protecao-colete-de-couro-reforcado",
  "categoria": "Proteção",
  "grupo": "",
  "nome": "Colete de couro reforçado",
  "precoTexto": "$100-200",
  "preco": 200,
  "espaco": "—",
  "detalhe": "Redução: 1 · Limite: 3 · Penalidade: −1 Movimento"
 },
 {
  "id": "protecao-colete-de-couro-com-madeira",
  "categoria": "Proteção",
  "grupo": "",
  "nome": "Colete de couro com madeira",
  "precoTexto": "$150-250",
  "preco": 250,
  "espaco": "—",
  "detalhe": "Redução: 2 · Limite: 4 · Penalidade: −1 Ação e −1 Movimento"
 },
 {
  "id": "protecao-ombreiras-de-ferro",
  "categoria": "Proteção",
  "grupo": "",
  "nome": "Ombreiras de ferro",
  "precoTexto": "$400-500",
  "preco": 500,
  "espaco": "—",
  "detalhe": "Redução: 2 · Limite: 4 · Penalidade: −2 Movimentos"
 },
 {
  "id": "protecao-placas-de-metal",
  "categoria": "Proteção",
  "grupo": "",
  "nome": "Placas de metal",
  "precoTexto": "$100-400",
  "preco": 400,
  "espaco": "—",
  "detalhe": "Redução: 3 · Limite: 5 · Penalidade: −2 Movimentos e −1 Ação"
 },
 {
  "id": "protecao-panelas-chumbadas",
  "categoria": "Proteção",
  "grupo": "",
  "nome": "Panelas chumbadas",
  "precoTexto": "$200-400",
  "preco": 400,
  "espaco": "—",
  "detalhe": "Redução: 3 · Limite: 4 · Penalidade: −1 Movimento e −2 Ações"
 },
 {
  "id": "animais-montaria-e-transporte-cavalo",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Cavalo",
  "precoTexto": "$1-250",
  "preco": 250,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-mula",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Mula",
  "precoTexto": "$1-100",
  "preco": 100,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-sela",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Sela",
  "precoTexto": "$3-10",
  "preco": 10,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-bolsa-de-montaria",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Bolsa de montaria",
  "precoTexto": "$2-10",
  "preco": 10,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-curral-dia-semana",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Curral (dia / semana)",
  "precoTexto": "$1 / $2",
  "preco": 1,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-carroca",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Carroça",
  "precoTexto": "$15-30",
  "preco": 30,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-carro",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Carro",
  "precoTexto": "$1-25",
  "preco": 25,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-coche-elegante",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Coche elegante",
  "precoTexto": "$400",
  "preco": 400,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-canoa",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Canoa",
  "precoTexto": "$20-50",
  "preco": 50,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-bovino",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Bovino",
  "precoTexto": "$10-300",
  "preco": 300,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-bode",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Bode",
  "precoTexto": "$10-100",
  "preco": 100,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-ovelha",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Ovelha",
  "precoTexto": "$5",
  "preco": 5,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-suino",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Suíno",
  "precoTexto": "$10-30",
  "preco": 30,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-galinhas",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Galinhas",
  "precoTexto": "$1-3",
  "preco": 3,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "animais-montaria-e-transporte-apicultura-colmeia",
  "categoria": "Animais, montaria e transporte",
  "grupo": "",
  "nome": "Apicultura (colmeia)",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-acucar-kg",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Açúcar ½ kg",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-atum-em-lata",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Atum em lata",
  "precoTexto": "$0,10-0,50",
  "preco": 0.5,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-biscoitos",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Biscoitos",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-carne-seca-1-kg",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Carne seca 1 kg",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "mercearia-cenouras-5",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Cenouras (5)",
  "precoTexto": "$0,05-0,25",
  "preco": 0.25,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-ervilhas",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Ervilhas",
  "precoTexto": "$3-15",
  "preco": 15,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-farinha",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Farinha",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-feijao",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Feijão",
  "precoTexto": "$0,50-2",
  "preco": 2,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "mercearia-macas-3",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Maçãs (3)",
  "precoTexto": "$0,10",
  "preco": 0.1,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-milho-em-lata",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Milho em lata",
  "precoTexto": "$0,10-0,50",
  "preco": 0.5,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-ovos-6",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Ovos (6)",
  "precoTexto": "$1-2,50",
  "preco": 2.5,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-pao-de-queijo-10",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Pão de queijo (10)",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-queijo-kg",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Queijo ½ kg",
  "precoTexto": "$3-6",
  "preco": 6,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-sardinha",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Sardinha",
  "precoTexto": "$0,10-0,25",
  "preco": 0.25,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-sopa",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Sopa",
  "precoTexto": "$0,50-2",
  "preco": 2,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-azeite",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Azeite",
  "precoTexto": "$2",
  "preco": 2,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-chocolate",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Chocolate",
  "precoTexto": "$1-4",
  "preco": 4,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-alcacuz",
  "categoria": "Mercearia",
  "grupo": "Comida",
  "nome": "Alcaçuz",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-cafe-em-lata",
  "categoria": "Mercearia",
  "grupo": "Bebida",
  "nome": "Café em lata",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-cha-kg",
  "categoria": "Mercearia",
  "grupo": "Bebida",
  "nome": "Chá ½ kg",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-leite-l",
  "categoria": "Mercearia",
  "grupo": "Bebida",
  "nome": "Leite ½ L",
  "precoTexto": "$3-5",
  "preco": 5,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "mercearia-cerveja",
  "categoria": "Mercearia",
  "grupo": "Bebida",
  "nome": "Cerveja",
  "precoTexto": "$0,25-1",
  "preco": 1,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "mercearia-pinga",
  "categoria": "Mercearia",
  "grupo": "Bebida",
  "nome": "Pinga",
  "precoTexto": "$0,25-1",
  "preco": 1,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "mercearia-vinho",
  "categoria": "Mercearia",
  "grupo": "Bebida",
  "nome": "Vinho",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "mercearia-uisque",
  "categoria": "Mercearia",
  "grupo": "Bebida",
  "nome": "Uísque",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "mercearia-conhaque-fino",
  "categoria": "Mercearia",
  "grupo": "Bebida",
  "nome": "Conhaque fino",
  "precoTexto": "$40-60",
  "preco": 60,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-tabaco-kg",
  "categoria": "Mercearia",
  "grupo": "Fumo",
  "nome": "Tabaco ½ kg",
  "precoTexto": "$2-5",
  "preco": 5,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-paieiros-5",
  "categoria": "Mercearia",
  "grupo": "Fumo",
  "nome": "Paieiros (5)",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-erva-medicinal-kg",
  "categoria": "Mercearia",
  "grupo": "Outros",
  "nome": "Erva medicinal ½ kg",
  "precoTexto": "$5-50",
  "preco": 50,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-fosforos-10",
  "categoria": "Mercearia",
  "grupo": "Outros",
  "nome": "Fósforos (10)",
  "precoTexto": "$0,05-0,10",
  "preco": 0.1,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-jornal",
  "categoria": "Mercearia",
  "grupo": "Outros",
  "nome": "Jornal",
  "precoTexto": "$0,25",
  "preco": 0.25,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-mochila",
  "categoria": "Mercearia",
  "grupo": "Outros",
  "nome": "Mochila",
  "precoTexto": "$1",
  "preco": 1,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "mercearia-oleo-de-lanterna",
  "categoria": "Mercearia",
  "grupo": "Outros",
  "nome": "Óleo de lanterna",
  "precoTexto": "$0,25-0,50",
  "preco": 0.5,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-sabao",
  "categoria": "Mercearia",
  "grupo": "Outros",
  "nome": "Sabão",
  "precoTexto": "$0,10-0,25",
  "preco": 0.25,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-tabua-de-lavar",
  "categoria": "Mercearia",
  "grupo": "Outros",
  "nome": "Tábua de lavar",
  "precoTexto": "$1-3",
  "preco": 3,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "mercearia-tonico-capilar",
  "categoria": "Mercearia",
  "grupo": "Outros",
  "nome": "Tônico capilar",
  "precoTexto": "$10-15",
  "preco": 15,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "mercearia-unguento",
  "categoria": "Mercearia",
  "grupo": "Outros",
  "nome": "Unguento",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "mercearia-camera-fotografica",
  "categoria": "Mercearia",
  "grupo": "Outros",
  "nome": "Câmera fotográfica",
  "precoTexto": "$3000",
  "preco": 3000,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "moda-blusa-de-inverno",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Blusa de inverno",
  "precoTexto": "$10-30",
  "preco": 30,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-blusa-de-verao",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Blusa de verão",
  "precoTexto": "$1-5",
  "preco": 5,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-calca",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Calça",
  "precoTexto": "$2-8",
  "preco": 8,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-camisa",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Camisa",
  "precoTexto": "$2-5",
  "preco": 5,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-camisola",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Camisola",
  "precoTexto": "$10-25",
  "preco": 25,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-casaco",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Casaco",
  "precoTexto": "$2-15",
  "preco": 15,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-ceroulas",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Ceroulas",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-colete",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Colete",
  "precoTexto": "$3-15",
  "preco": 15,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-jaqueta",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Jaqueta",
  "precoTexto": "$10-300",
  "preco": 300,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-macacao-jeans",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Macacão jeans",
  "precoTexto": "$0,50-3",
  "preco": 3,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-meias",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Meias",
  "precoTexto": "$0,10-0,25",
  "preco": 0.25,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-paleto",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Paletó",
  "precoTexto": "$20-50",
  "preco": 50,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-pijama",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Pijama",
  "precoTexto": "$1-30",
  "preco": 30,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-poncho",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Poncho",
  "precoTexto": "$1-50",
  "preco": 50,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-saia",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Saia",
  "precoTexto": "$1-15",
  "preco": 15,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-sobretudo",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Sobretudo",
  "precoTexto": "$10-200",
  "preco": 200,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-tuxedo",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Tuxedo",
  "precoTexto": "$10-50",
  "preco": 50,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-vestido",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Vestido",
  "precoTexto": "$2-150",
  "preco": 150,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-lingerie",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Lingerie",
  "precoTexto": "$3-100",
  "preco": 100,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-batina",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Batina",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-avental-de-medico",
  "categoria": "Moda",
  "grupo": "Roupas",
  "nome": "Avental de médico",
  "precoTexto": "$2-5",
  "preco": 5,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-boina",
  "categoria": "Moda",
  "grupo": "Chapéus e calçados",
  "nome": "Boina",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-cartola",
  "categoria": "Moda",
  "grupo": "Chapéus e calçados",
  "nome": "Cartola",
  "precoTexto": "$15-20",
  "preco": 20,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-chapeu",
  "categoria": "Moda",
  "grupo": "Chapéus e calçados",
  "nome": "Chapéu",
  "precoTexto": "$5-100",
  "preco": 100,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-sombrero",
  "categoria": "Moda",
  "grupo": "Chapéus e calçados",
  "nome": "Sombrero",
  "precoTexto": "$5-20",
  "preco": 20,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-botas",
  "categoria": "Moda",
  "grupo": "Chapéus e calçados",
  "nome": "Botas",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-sapatos",
  "categoria": "Moda",
  "grupo": "Chapéus e calçados",
  "nome": "Sapatos",
  "precoTexto": "$2-100",
  "preco": 100,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-perneiras",
  "categoria": "Moda",
  "grupo": "Chapéus e calçados",
  "nome": "Perneiras",
  "precoTexto": "$10-15",
  "preco": 15,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-bengala",
  "categoria": "Moda",
  "grupo": "Acessórios",
  "nome": "Bengala",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-bolsa-de-mao",
  "categoria": "Moda",
  "grupo": "Acessórios",
  "nome": "Bolsa de mão",
  "precoTexto": "$10-20",
  "preco": 20,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-cinto",
  "categoria": "Moda",
  "grupo": "Acessórios",
  "nome": "Cinto",
  "precoTexto": "$1-5",
  "preco": 5,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-echarpe",
  "categoria": "Moda",
  "grupo": "Acessórios",
  "nome": "Echarpe",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-gravata",
  "categoria": "Moda",
  "grupo": "Acessórios",
  "nome": "Gravata",
  "precoTexto": "$1-5",
  "preco": 5,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-lenco",
  "categoria": "Moda",
  "grupo": "Acessórios",
  "nome": "Lenço",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-leque",
  "categoria": "Moda",
  "grupo": "Acessórios",
  "nome": "Leque",
  "precoTexto": "$1-3",
  "preco": 3,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-luvas",
  "categoria": "Moda",
  "grupo": "Acessórios",
  "nome": "Luvas",
  "precoTexto": "$0,25-1",
  "preco": 1,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-oculos",
  "categoria": "Moda",
  "grupo": "Acessórios",
  "nome": "Óculos",
  "precoTexto": "$5-25",
  "preco": 25,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-suspensorios",
  "categoria": "Moda",
  "grupo": "Acessórios",
  "nome": "Suspensórios",
  "precoTexto": "$1-5",
  "preco": 5,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-xale",
  "categoria": "Moda",
  "grupo": "Acessórios",
  "nome": "Xale",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-estetoscopio",
  "categoria": "Moda",
  "grupo": "Acessórios",
  "nome": "Estetoscópio",
  "precoTexto": "$10-50",
  "preco": 50,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-anel",
  "categoria": "Moda",
  "grupo": "Joias",
  "nome": "Anel",
  "precoTexto": "$1-1500",
  "preco": 1500,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-brincos",
  "categoria": "Moda",
  "grupo": "Joias",
  "nome": "Brincos",
  "precoTexto": "$5-1500",
  "preco": 1500,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-broche",
  "categoria": "Moda",
  "grupo": "Joias",
  "nome": "Broche",
  "precoTexto": "$2-500",
  "preco": 500,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-colar",
  "categoria": "Moda",
  "grupo": "Joias",
  "nome": "Colar",
  "precoTexto": "$2-2500",
  "preco": 2500,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-gargantilha",
  "categoria": "Moda",
  "grupo": "Joias",
  "nome": "Gargantilha",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "moda-pulseira",
  "categoria": "Moda",
  "grupo": "Joias",
  "nome": "Pulseira",
  "precoTexto": "$2-2000",
  "preco": 2000,
  "espaco": "roupa",
  "detalhe": ""
 },
 {
  "id": "armazem-barraca",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Barraca",
  "precoTexto": "$7-12",
  "preco": 12,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-saco-de-dormir",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Saco de dormir",
  "precoTexto": "$0,25-0,50",
  "preco": 0.5,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-lona-2-m",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Lona 2 m",
  "precoTexto": "$20-30",
  "preco": 30,
  "espaco": "2",
  "detalhe": ""
 },
 {
  "id": "armazem-cantil",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Cantil",
  "precoTexto": "$3-5",
  "preco": 5,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "armazem-panela",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Panela",
  "precoTexto": "$3-10",
  "preco": 10,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-lanterna",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Lanterna",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-oleo-em-lata",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Óleo em lata",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-pederneira",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Pederneira",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "armazem-isqueiro",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Isqueiro",
  "precoTexto": "$5-30",
  "preco": 30,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "armazem-bussola",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Bússola",
  "precoTexto": "$1-5",
  "preco": 5,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "armazem-binoculo",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Binóculo",
  "precoTexto": "$25-40",
  "preco": 40,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "armazem-relogio-de-bolso",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Relógio de bolso",
  "precoTexto": "$25-50",
  "preco": 50,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "armazem-vara-de-pescar",
  "categoria": "Armazém",
  "grupo": "Acampamento e viagem",
  "nome": "Vara de pescar",
  "precoTexto": "$3-5",
  "preco": 5,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-alicate-de-arame",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Alicate de arame",
  "precoTexto": "$20-50",
  "preco": 50,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-arame-10-m",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Arame 10 m",
  "precoTexto": "$3-5",
  "preco": 5,
  "espaco": "2",
  "detalhe": ""
 },
 {
  "id": "armazem-corda-5-m",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Corda 5 m",
  "precoTexto": "$1-5",
  "preco": 5,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-corrente-2-m",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Corrente 2 m",
  "precoTexto": "$10-25",
  "preco": 25,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-cadeado",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Cadeado",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "armazem-algemas",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Algemas",
  "precoTexto": "$2-4",
  "preco": 4,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "armazem-gazuas-20",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Gazuas (20)",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-pe-de-cabra",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Pé de cabra",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-pa",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Pá",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-picareta",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Picareta",
  "precoTexto": "$10-25",
  "preco": 25,
  "espaco": "2",
  "detalhe": ""
 },
 {
  "id": "armazem-machado",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Machado",
  "precoTexto": "$10-25",
  "preco": 25,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-marreta",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Marreta",
  "precoTexto": "$10-25",
  "preco": 25,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-foice",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Foice",
  "precoTexto": "$10-25",
  "preco": 25,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-forcado",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Forcado",
  "precoTexto": "$10-25",
  "preco": 25,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-tesourao",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Tesourão",
  "precoTexto": "$25-50",
  "preco": 50,
  "espaco": "2",
  "detalhe": ""
 },
 {
  "id": "armazem-pregos-20",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Pregos (20)",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "armazem-graxa",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Graxa",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "armazem-linha-e-agulha",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Linha e agulha",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "armazem-oculos-de-protecao",
  "categoria": "Armazém",
  "grupo": "Ferramentas",
  "nome": "Óculos de proteção",
  "precoTexto": "$20-50",
  "preco": 50,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "armazem-detonador",
  "categoria": "Armazém",
  "grupo": "Explosivos",
  "nome": "Detonador",
  "precoTexto": "$3-5",
  "preco": 5,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-pavio-10-m",
  "categoria": "Armazém",
  "grupo": "Explosivos",
  "nome": "Pavio 10 m",
  "precoTexto": "$10-15",
  "preco": 15,
  "espaco": "2",
  "detalhe": ""
 },
 {
  "id": "armazem-baralho",
  "categoria": "Armazém",
  "grupo": "Jogos",
  "nome": "Baralho",
  "precoTexto": "$0,50-2",
  "preco": 2,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "armazem-dados",
  "categoria": "Armazém",
  "grupo": "Jogos",
  "nome": "Dados",
  "precoTexto": "$0,50-1",
  "preco": 1,
  "espaco": "—",
  "detalhe": ""
 },
 {
  "id": "armazem-brinquedo",
  "categoria": "Armazém",
  "grupo": "Jogos",
  "nome": "Brinquedo",
  "precoTexto": "$10-20",
  "preco": 20,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "armazem-acordeao",
  "categoria": "Armazém",
  "grupo": "Instrumentos",
  "nome": "Acordeão",
  "precoTexto": "$30-50",
  "preco": 50,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-banjo",
  "categoria": "Armazém",
  "grupo": "Instrumentos",
  "nome": "Banjo",
  "precoTexto": "$50-100",
  "preco": 100,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-berimbau",
  "categoria": "Armazém",
  "grupo": "Instrumentos",
  "nome": "Berimbau",
  "precoTexto": "$1-2",
  "preco": 2,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-flauta",
  "categoria": "Armazém",
  "grupo": "Instrumentos",
  "nome": "Flauta",
  "precoTexto": "$2-100",
  "preco": 100,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-gaita",
  "categoria": "Armazém",
  "grupo": "Instrumentos",
  "nome": "Gaita",
  "precoTexto": "$15-25",
  "preco": 25,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-ganza",
  "categoria": "Armazém",
  "grupo": "Instrumentos",
  "nome": "Ganzá",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-pandeiro",
  "categoria": "Armazém",
  "grupo": "Instrumentos",
  "nome": "Pandeiro",
  "precoTexto": "$60-80",
  "preco": 80,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-tamborim",
  "categoria": "Armazém",
  "grupo": "Instrumentos",
  "nome": "Tamborim",
  "precoTexto": "$10-20",
  "preco": 20,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-viola",
  "categoria": "Armazém",
  "grupo": "Instrumentos",
  "nome": "Viola",
  "precoTexto": "$30-60",
  "preco": 60,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-violao",
  "categoria": "Armazém",
  "grupo": "Instrumentos",
  "nome": "Violão",
  "precoTexto": "$30-60",
  "preco": 60,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-violino",
  "categoria": "Armazém",
  "grupo": "Instrumentos",
  "nome": "Violino",
  "precoTexto": "$50-100",
  "preco": 100,
  "espaco": "1",
  "detalhe": ""
 },
 {
  "id": "armazem-zabumba",
  "categoria": "Armazém",
  "grupo": "Instrumentos",
  "nome": "Zabumba",
  "precoTexto": "$30-50",
  "preco": 50,
  "espaco": "2",
  "detalhe": ""
 },
 {
  "id": "farmacia-adrenalina",
  "categoria": "Farmácia",
  "grupo": "",
  "nome": "Adrenalina",
  "precoTexto": "$400-500",
  "preco": 500,
  "espaco": "½",
  "detalhe": "Efeito: 1 Ação: recupera 3 Vida. Quando passa o efeito, −1 Ação e −1 Movimento até descansar. Se isso zerar suas Ações, você morre."
 },
 {
  "id": "farmacia-canfora",
  "categoria": "Farmácia",
  "grupo": "",
  "nome": "Cânfora",
  "precoTexto": "$10-30",
  "preco": 30,
  "espaco": "½",
  "detalhe": "Efeito: 1 Ação em combate: cura 1."
 },
 {
  "id": "farmacia-unguento",
  "categoria": "Farmácia",
  "grupo": "",
  "nome": "Unguento",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "½",
  "detalhe": "Efeito: Cura 1 Vida durante um descanso."
 },
 {
  "id": "farmacia-pomada-de-cavalo",
  "categoria": "Farmácia",
  "grupo": "",
  "nome": "Pomada de cavalo",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "½",
  "detalhe": "Efeito: A montaria cura 3 durante um descanso."
 },
 {
  "id": "farmacia-tonico-milagroso",
  "categoria": "Farmácia",
  "grupo": "",
  "nome": "Tônico milagroso",
  "precoTexto": "$10-50",
  "preco": 50,
  "espaco": "½",
  "detalhe": "Efeito: Teste de Sorte: carta preta cura 3 Vida; carta vermelha envenena."
 },
 {
  "id": "farmacia-morfina",
  "categoria": "Farmácia",
  "grupo": "",
  "nome": "Morfina",
  "precoTexto": "$50-100",
  "preco": 100,
  "espaco": "½",
  "detalhe": "Efeito: Anestésico forte."
 },
 {
  "id": "farmacia-alcool",
  "categoria": "Farmácia",
  "grupo": "",
  "nome": "Álcool",
  "precoTexto": "$3-5",
  "preco": 5,
  "espaco": "½",
  "detalhe": "Efeito: Desinfeta feridas."
 },
 {
  "id": "farmacia-arsenico",
  "categoria": "Farmácia",
  "grupo": "",
  "nome": "Arsênico",
  "precoTexto": "$2-4",
  "preco": 4,
  "espaco": "½",
  "detalhe": "Efeito: Contra veneno."
 },
 {
  "id": "farmacia-laxante",
  "categoria": "Farmácia",
  "grupo": "",
  "nome": "Laxante",
  "precoTexto": "$5-10",
  "preco": 10,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "farmacia-xarope-de-tosse",
  "categoria": "Farmácia",
  "grupo": "",
  "nome": "Xarope de tosse",
  "precoTexto": "$2-5",
  "preco": 5,
  "espaco": "½",
  "detalhe": ""
 },
 {
  "id": "farmacia-ervas-babosa-boldo-cavalinha-erva-doce-gengibre-mil",
  "categoria": "Farmácia",
  "grupo": "",
  "nome": "Ervas (babosa, boldo, cavalinha, erva-doce, gengibre, mil-folhas)",
  "precoTexto": "$2 cada",
  "preco": 2,
  "espaco": "½",
  "detalhe": "Efeito: Remédios caseiros; a mesa combina o uso."
 },
 {
  "id": "farmacia-folha-de-salgueiro",
  "categoria": "Farmácia",
  "grupo": "",
  "nome": "Folha de salgueiro",
  "precoTexto": "$3",
  "preco": 3,
  "espaco": "½",
  "detalhe": "Efeito: Alivia dor e febre."
 }
];

export const itemDoCatalogo = (id: unknown) => GRANDE_CATALOGO.find((i) => i.id === id);
