/*
 * As cinco classes da campanha e as Habilidades das fichas revisadas
 * (WWE/revisado/fichas/ficha_*.md). Gerado a partir das fichas: ao mudar uma ficha, gere de novo.
 * **Negrito** segue a marcação do livro.
 */

export type Grau = 'Básica' | 'Avançada' | 'Lendária';

export type Habilidade = {
  id: string;
  nome: string;
  /** Custo em Esperança, como na ficha ("1 Esperança", "Permanente (sem custo)"). */
  custo: string;
  texto: string;
  grau: Grau;
  /** Nível mínimo para marcar. */
  nivel: number;
  /** Requisito como está na ficha ("nível 3+ e Olhos da Mata"). */
  requisito: string;
  /** IDs das Habilidades que precisam estar marcadas antes. */
  exige: string[];
  /** Vem marcada na ficha da classe. */
  inicial: boolean;
  /** Quantas vezes pode ser escolhida. */
  vezes: number;
};
/** Nome antigo, de quando as Habilidades se chamavam movimentos. */
export type Movimento = Habilidade;

export type Classe = {
  id: string;
  nome: string;
  descricao: string;
  principal: string;
  habilidades: Habilidade[];
};

export const CLASSES: Classe[] = [
  {
    "id": "chefe",
    "nome": "O Chefe",
    "descricao": "Esperar pela paz não basta. A encrenca sempre chega no próximo trem. E é por isso que precisamos de você: para treinar os homens, guarnecer a estação, assumir o comando quando o tiroteio começa. Para ter sangue frio de mandar seus vizinhos para a morte certa e manter a cidade de pé. Esse é o trabalho, Chefe. Você dá conta?",
    "principal": "Coragem e Intelecto",
    "habilidades": [
      {
        "id": "colete-de-couro",
        "nome": "Colete de Couro",
        "custo": "Permanente (sem custo)",
        "texto": "Quando você usa uma proteção (sobretudo, colete, placas), ignore a penalidade de -1 Movimento dela. Além disso, a Gangue (e só ela) pode usar barricadas improvisadas sem gastar Movimentos.\nSe escolher esta Habilidade no começo do jogo, acrescente um ◇◇ colete de couro reforçado ao seu equipamento.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "a-gangue",
        "nome": "A Gangue",
        "custo": "Permanente (sem custo)",
        "texto": "Você tem uma gangue de uns cinco valentes da cidade com fibra. Veja **A Gangue** acima.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": true,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "gangue-veterana",
        "nome": "Gangue Veterana",
        "custo": "Permanente (sem custo)",
        "texto": "Cada vez que escolher esta Habilidade, escolha 1. Você também pode reescolher o Instinto e o Custo deles.\n☐ Escolha 2 novos rótulos para a Gangue\n☐ O dano da Gangue em grupo sobe de +1 para +2\n☐ Cada capanga ganha +1 Círculo de Vida",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "A Gangue",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "a-gangue"
        ]
      },
      {
        "id": "lider-da-linha-de-frente",
        "nome": "Líder da Linha de Frente",
        "custo": "1 Esperança ◯◯",
        "texto": "Quando você **lidera sua Gangue em combate**, receba 2 Presença. Gaste 1 Presença no lugar da Lealdade da Gangue, ou para dar +1 de Defesa a um aliado até o seu próximo turno (como se estivesse protegendo-o).",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "atributo-aprimorado",
        "nome": "Atributo Aprimorado",
        "custo": "Permanente (sem custo)",
        "texto": "Cada vez que escolher esta Habilidade, aumente um Atributo em 1 (até o máximo de 2) ou um Antecedente em 1 (até o máximo de 3).",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 3,
        "exige": []
      },
      {
        "id": "logistica",
        "nome": "Logística",
        "custo": "1 Esperança",
        "texto": "Quando você **Convoca Forças** ou **Requisita** no Acampamento (veja a ficha do Acampamento), tem Vantagem. Você pode rolar +Intelecto em vez de +Moral.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": true,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "ler-o-terreno",
        "nome": "Ler o Terreno",
        "custo": "1 Esperança",
        "texto": "Quando você **dedica um momento a examinar o terreno**, faça ao Juiz uma das perguntas abaixo; tenha Vantagem na próxima rolagem para agir sobre a resposta.\n◎ Qual é o melhor caminho para entrar, sair, atravessar ou contornar?\n◎ Onde é o melhor ponto para uma armadilha ou emboscada?\n◎ Onde é a posição mais defensável?\n◎ O que aqui está fora do lugar?",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "preparar-as-boas-vindas",
        "nome": "Preparar as Boas-Vindas",
        "custo": "1 Esperança ◯◯",
        "texto": "Quando você **faz seus aliados fortificarem uma posição e esperarem pelo tiroteio**, receba 1 Surpresa se for às pressas, ou 2 Surpresas se puderem levar o tempo necessário.\nDepois que o combate começa, gaste 1 Surpresa para revelar uma manobra, defesa ou truque sujo que preparou antes (dinamite enterrada, um atirador no campanário, a ponte serrada) e role **+Intelecto**: com 10+, funciona tão bem quanto se poderia esperar e você ainda tem cartas na manga: recupere 1 Surpresa; com 7-9, funciona tão bem quanto se poderia esperar.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "Ler o Terreno",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "ler-o-terreno"
        ]
      },
      {
        "id": "golpe-de-abertura",
        "nome": "Golpe de Abertura",
        "custo": "1 Esperança",
        "texto": "Quando você **Atira ou Luta e tira 7+**, pode causar 1 de dano a menos. Se fizer isso, cria uma abertura: o próximo ataque de um aliado contra esse alvo tem +1 (isso não conta no limite de ajudas). Descreva!",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "sacode-a-poeira-e-levanta",
        "nome": "Sacode a Poeira e Levanta",
        "custo": "1 Esperança",
        "texto": "Quando você **ordena a um aliado que supere o medo, a dor, a dúvida ou o engano**, role **+Coragem**: com 10+, ele supera; com 7-9, um PJ tem Vantagem para superar, e um NPC supera, mas vai precisar de tempo, vai ficar ressentido ou humilhado (o Juiz decide).",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "linha-de-fogo",
        "nome": "Linha de Fogo",
        "custo": "1 Esperança por combate",
        "texto": "Quando você **faz sua Gangue formar uma linha de fogo atrás de uma cobertura**, ela recebe +1 de Defesa além da cobertura e, enquanto mantiver a formação, pode atirar sem perder a cobertura. Quando a Gangue Ordenada tira 7+ para segurar a linha, você e um aliado também recebem +1 de Defesa nesta rodada.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "permissao-para-morrer-senhor",
        "nome": "Permissão para Morrer, Senhor?",
        "custo": "1 Esperança",
        "texto": "Quando **um dos seus seguidores morreria**, você pode gastar 1 da Lealdade dele para que ele sobreviva (fora de ação, mas vivo). Se deixar que ele morra, marque XP.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "fala-mansa",
        "nome": "Fala Mansa",
        "custo": "1 Esperança",
        "texto": "Quando você **oferece paz, mas o inimigo recusa**, tenha Vantagem na próxima rolagem contra ele.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "estentoreo",
        "nome": "Estentóreo",
        "custo": "1 Esperança ◯◯",
        "texto": "Quando você **ergue a voz**, ela vai longe e atravessa até o estrondo dos tiros e dos trens. Quando você **entra em combate**, receba 2 Comando. Gaste 1 Comando para gritar uma ordem ou um aviso e escolha 1:\n◎ PJs têm Vantagem na próxima rolagem para fazer o que você diz\n◎ Vantagem para Ordenar a Gangue ou Convocar Forças",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "tirar-a-medida",
        "nome": "Tirar a Medida",
        "custo": "1 Esperança",
        "texto": "Quando você **avalia alguém**, faça ao jogador ou ao Juiz uma das perguntas abaixo e receba uma resposta honesta. Se a pessoa teme ou respeita você (à escolha dela), faça outra pergunta. Você não pode usar esta Habilidade nela de novo até a relação de vocês mudar de verdade.\n◎ Posso confiar nela (para ______)?\n◎ O que ela pretende fazer?\n◎ Como ela é mais útil, ou mais perigosa?\n◎ Que fraqueza dela posso explorar?",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "nos-poucos-e-bons",
        "nome": "Nós, Poucos e Bons",
        "custo": "2 Esperança",
        "texto": "Quando você **faz um discurso inspirador antes de enfrentar uma ameaça terrível**, role **+Coragem**: com 10+, cada aliado recebe 2 Inspiração; com 7-9, cada aliado recebe 1 Inspiração; com 6-, cada aliado recebe 1, mas você tem Desvantagem em todas as rolagens até contar suas dúvidas a alguém.\nDepois que o combate começa, os aliados podem gastar Inspiração a qualquer momento, 1 por 1, para:\n◎ Agir sem medo diante do terror ou de chances esmagadoras\n◎ Ficar com 1 Círculo de Vida em vez de zerar\n◎ Causar +1 de dano num ataque que acabou de acertar",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "artes-da-guerra",
        "nome": "Artes da Guerra",
        "custo": "o custo da Habilidade escolhida",
        "texto": "Escolha uma Habilidade das fichas do Pistoleiro, Estudioso, Combatente ou Enganador para o qual você se qualifique. Pode escolher de uma ficha diferente a cada vez. Não pode escolher Atributo Aprimorado, Atributo Superior nem Habilidades Lendárias.",
        "grau": "Básica",
        "nivel": 2,
        "requisito": "nível 2+",
        "inicial": false,
        "vezes": 2,
        "exige": []
      },
      {
        "id": "graca-no-campo-de-batalha",
        "nome": "Graça no Campo de Batalha",
        "custo": "1 Esperança por combate",
        "texto": "Quando você **sofre dano enquanto lidera seus aliados em combate**, reduza o dano em 1 (mínimo 0).",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Líder da Linha de Frente",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "lider-da-linha-de-frente"
        ]
      },
      {
        "id": "herois-ate-o-fim",
        "nome": "Heróis até o Fim",
        "custo": "Permanente (sem custo)",
        "texto": "Cada vez que escolher esta Habilidade, escolha 1:\n☐ Eles são excepcionais (atacam como NdC 4, +2 no ataque)\n☐ Eles não fogem diante do terror nem do horror\n☐ Cada capanga ganha +2 Círculos de Vida\n☐ O dano da Gangue em grupo sobe mais +1",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Gangue Veterana",
        "inicial": false,
        "vezes": 2,
        "exige": [
          "gangue-veterana"
        ]
      },
      {
        "id": "fogo-concentrado",
        "nome": "Fogo Concentrado",
        "custo": "2 Esperança (ou 1 Comando)",
        "texto": "Você pode gastar 2 Esperança (ou 1 Comando) para ordenar que seus aliados derrubem um inimigo. Se fizer isso, cada aliado causa +1 de dano no próximo ataque que acertar esse inimigo.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Estentóreo",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "estentoreo"
        ]
      },
      {
        "id": "como-um-livro-aberto",
        "nome": "Como um Livro Aberto",
        "custo": "sem custo extra (melhora Tirar a Medida)",
        "texto": "Quando você **Tira a Medida de alguém que teme ou respeita você**, sua segunda pergunta pode ser qualquer coisa. O Juiz pode perguntar como você saberia disso; responda ou pergunte outra coisa.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Tirar a Medida",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "tirar-a-medida"
        ]
      },
      {
        "id": "postura-nobre",
        "nome": "Postura Nobre",
        "custo": "Permanente (sem custo)",
        "texto": "Quando você **conduz um NPC através do perigo e o leva de volta à segurança**, se ele não for da sua Gangue, vai se oferecer para entrar nela ou prometer ajuda e apoio no futuro.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Sacode a Poeira e Levanta",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "sacode-a-poeira-e-levanta"
        ]
      },
      {
        "id": "paz-pela-forca",
        "nome": "Paz pela Força",
        "custo": "2 Esperança por cena",
        "texto": "Quando você **está pronto para lutar ao lado de aliados de mesma convicção**, qualquer um capaz de sentir medo reconhece você como uma ameaça séria e trata você de acordo. NPCs comuns de NdC menor que o seu nível não atacam você primeiro.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Fala Mansa",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "fala-mansa"
        ]
      },
      {
        "id": "atributo-superior",
        "nome": "Atributo Superior",
        "custo": "Permanente (sem custo)",
        "texto": "Aumente um Atributo em 1 (até o máximo de 3).",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Atributo Aprimorado marcado ao menos uma vez",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "atributo-aprimorado"
        ]
      },
      {
        "id": "ordem-do-dia",
        "nome": "Ordem do Dia",
        "custo": "3 Esperança, uma vez por combate",
        "texto": "No seu turno, dê a ordem: cada aliado (PJs e a Gangue) faz na hora um ataque ou um Movimento, fora da vez dele e sem gastar Ações. Esses ataques não geram Esperança nem Medo.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e Fogo Concentrado",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "fogo-concentrado"
        ]
      },
      {
        "id": "ninguem-fica-para-tras",
        "nome": "Ninguém Fica para Trás",
        "custo": "2 Esperança, uma vez por sessão",
        "texto": "Quando um aliado perto de você **sofreria o dano que o derruba**, você se joga na frente: o dano vai para você (Graça no Campo de Batalha reduz normalmente) e o aliado fica de pé.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e Graça no Campo de Batalha",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "graca-no-campo-de-batalha"
        ]
      },
      {
        "id": "o-bando-e-minha-familia",
        "nome": "O Bando É Minha Família",
        "custo": "Permanente (sem custo)",
        "texto": "A Gangue ganha +1 Ação por turno. Uma vez por sessão, quando um capanga morreria, ele sobrevive fora do combate, sem gastar Lealdade.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e Heróis até o Fim",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "herois-ate-o-fim"
        ]
      }
    ]
  },
  {
    "id": "pistoleiro",
    "nome": "O Pistoleiro",
    "descricao": "Tem gente que nasce para plantar, gente que nasce para rezar e gente que nasce com o dedo no gatilho. Sua arma é a extensão do seu braço, e quando o salão fica em silêncio e as mãos descem para os coldres, todo mundo olha para você. Você não hesita. Nunca hesitou. E é isso que um dia vai te matar, ou te transformar em lenda.",
    "principal": "Velocidade e Violência",
    "habilidades": [
      {
        "id": "tudo-no-pulso",
        "nome": "Tudo no Pulso",
        "custo": "1 Esperança",
        "texto": "Quando você **saca antes de um combate começar** (o rival hesita, o salão congela, você vê a emboscada primeiro), puxe 2 cartas de iniciativa e fique com a melhor (não acumula com outros efeitos que puxam cartas extras). Seu primeiro ataque do combate tem Vantagem.\nQuando você **atira em um alvo desprevenido**, o tiro causa +1 de dano.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": true,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "casca-grossa",
        "nome": "Casca-Grossa",
        "custo": "1 Esperança",
        "texto": "Você está acostumado a apanhar e a tomar tiro de raspão. Uma vez por rodada, quando você **sofreria dano de Vida**, role **+Físico**: com 10+, todo o dano vai para os Círculos de Dor em vez da Vida; com 7-9, reduza o dano de Vida em 1, e esse 1 vai para a Dor; com 6-, você sofre o dano normal.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": true,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "vinganca-pura",
        "nome": "Vingança Pura",
        "custo": "1 Esperança",
        "texto": "Quando você **ataca um inimigo que acabou de ferir você ou um aliado** (desde o seu último turno), tem Vantagem e causa +1 de dano.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "frio-como-pedra",
        "nome": "Frio como Pedra",
        "custo": "1 Esperança",
        "texto": "Quando você **faz um Teste de Antecedente sob fogo** e mantém a calma, pode gastar 1 Esperança para transformar uma falha (6-) em sucesso parcial (7-9).",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "recarga-relampago",
        "nome": "Recarga Relâmpago",
        "custo": "1 Esperança por combate",
        "texto": "Recarregar suas armas custa 1 Ação a menos (mínimo 0, uma vez por turno). Com recarga 0, você recarrega enquanto se move.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "reputacao-te-precede",
        "nome": "Reputação te Precede",
        "custo": "1 Esperança",
        "texto": "Quando você **ameaça alguém com a mão no coldre**, faça o Teste de Negócios com +Violência em vez de +Negócios. Com 10+, o NPC também conta algo que não queria contar.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "olhos-nas-costas",
        "nome": "Olhos nas Costas",
        "custo": "Permanente (sem custo)",
        "texto": "Você nunca é pego de surpresa: sua Defesa não cai para -2 em emboscadas, e você sempre puxa carta de iniciativa, mesmo quando os outros são surpreendidos.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "faro-de-cacador",
        "nome": "Faro de Caçador",
        "custo": "1 Esperança",
        "texto": "Quando você **segue o rastro de um procurado** (perguntando em salões, lendo pegadas, subornando o telegrafista), role **+Atenção**: com 10+, você sabe onde ele está e pode escolher onde encontrá-lo; com 7-9, você sabe onde ele está, mas ele sabe que você está chegando; com 6-, você encontra alguém do bando dele, e não do jeito que queria.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "atirador-de-elite",
        "nome": "Atirador de Elite",
        "custo": "1 Esperança",
        "texto": "Quando você **atira de uma posição elevada ou escondida**, a mais de 30 m, causa +1 de dano e o alvo não sabe de onde veio o tiro até o fim do seu turno.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "fuzil ou carabina",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "encarar-o-rival",
        "nome": "Encarar o Rival",
        "custo": "1 Esperança",
        "texto": "Num Duelo, antes das apostas, quando você **encara o rival nos olhos**, role **+Coragem**: com 10+, escolha 2; com 7-9, escolha 1; com 6-, o rival escolhe 1 contra você.\n◎ Troque 1 carta da sua mão por uma do topo do baralho\n◎ Veja 1 carta da mão do rival\n◎ O rival não pode aumentar a aposta nesta rodada",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "atributo-aprimorado",
        "nome": "Atributo Aprimorado",
        "custo": "Permanente (sem custo)",
        "texto": "Cada vez que escolher esta Habilidade, aumente um Atributo em 1 (até o máximo de 2) ou um Antecedente em 1 (até o máximo de 3).",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 2,
        "exige": []
      },
      {
        "id": "duelo-de-olhares",
        "nome": "Duelo de Olhares",
        "custo": "1 Esperança",
        "texto": "No começo de um combate, escolha um inimigo que possa ver você e role **+Coragem**: com 10+, ele hesita: vai para o fim da ordem de iniciativa e não ataca você na primeira rodada; com 7-9, ele não ataca você na primeira rodada, mas ataca outro alvo; com 6-, ele escolhe você como alvo e tem Vantagem no primeiro ataque.",
        "grau": "Básica",
        "nivel": 2,
        "requisito": "nível 2+ e Encarar o Rival ou Reputação te Precede",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "reputacao-te-precede",
          "encarar-o-rival"
        ]
      },
      {
        "id": "olho-morto",
        "nome": "Olho Morto",
        "custo": "1 Esperança",
        "texto": "Quando você **Mira**, a Defesa do alvo e a redução de dano da proteção que ele veste caem pela metade (arredonde para baixo).",
        "grau": "Básica",
        "nivel": 3,
        "requisito": "nível 3+ e Frio como Pedra",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "frio-como-pedra"
        ]
      },
      {
        "id": "extase-de-batalha",
        "nome": "Êxtase de Batalha",
        "custo": "1 Esperança por combate",
        "texto": "Quando você **se joga de cabeça no tiroteio**, ignore os efeitos da tabela de Dor até o fim do combate. Mas você não recua, não se rende e não foge enquanto houver inimigo de pé.",
        "grau": "Básica",
        "nivel": 3,
        "requisito": "nível 3+ e Vingança Pura",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "vinganca-pura"
        ]
      },
      {
        "id": "leque-de-balas",
        "nome": "Leque de Balas",
        "custo": "1 Esperança",
        "texto": "Quando você **bate no cão do revólver com a outra mão**, gaste 1 Movimento para disparar 2 tiros na mesma Ação, contra um ou dois alvos próximos um do outro. Role um ataque só: com 10+, os dois acertam; com 7-9, um acerta.",
        "grau": "Básica",
        "nivel": 3,
        "requisito": "nível 3+, revólver e Recarga Relâmpago",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "recarga-relampago"
        ]
      },
      {
        "id": "danca-da-morte",
        "nome": "Dança da Morte",
        "custo": "2 Esperança",
        "texto": "Com uma arma em cada mão, uma única Ação de Combate dispara contra até 3 inimigos diferentes. Faça um ataque só (Tudo ou Nada): com 10+, todos acertam; com 7-9, acertam 2.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Leque de Balas ou o par de revólveres",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "leque-de-balas"
        ]
      },
      {
        "id": "matador-de-lendas",
        "nome": "Matador de Lendas",
        "custo": "2 Esperança",
        "texto": "Quando você **acerta o ponto fraco de um NPC Especial, de uma fera ou de uma máquina** (a caldeira da locomotiva, o olho do urso, a garganta do vilão), cause o dobro do dano. Você precisa ter descoberto o ponto fraco antes (Teste de Atenção, Estudo Rápido ou na ficção).",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Faro de Caçador ou Olho Morto",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "faro-de-cacador",
          "olho-morto"
        ]
      },
      {
        "id": "a-mao-mais-rapida-do-oeste",
        "nome": "A Mão Mais Rápida do Oeste",
        "custo": "2 Esperança",
        "texto": "Num Duelo, depois que as mãos forem reveladas, se você perdeu por uma única categoria de mão (par contra dois pares, por exemplo), pode gastar 2 Esperança para empatar. Em empate, os dois atiram: cada um risca metade da aposta (arredondada para cima).",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Encarar o Rival",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "encarar-o-rival"
        ]
      },
      {
        "id": "ate-a-ultima-bala",
        "nome": "Até a Última Bala",
        "custo": "2 Esperança",
        "texto": "Na primeira vez em cada combate que você zeraria a Vida, fique com 1 Círculo de Vida e ganhe +1 Ação de Combate no seu próximo turno.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Casca-Grossa",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "casca-grossa"
        ]
      },
      {
        "id": "sombra-da-morte",
        "nome": "Sombra da Morte",
        "custo": "1 Esperança por cena",
        "texto": "Quando você **entra num lugar com a arma à mostra**, NPCs comuns de NdC 1 e 2 não sacam contra você a menos que alguém mais forte mande. Os outros sabem que vão sangrar.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Reputação te Precede",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "reputacao-te-precede"
        ]
      },
      {
        "id": "atributo-superior",
        "nome": "Atributo Superior",
        "custo": "Permanente (sem custo)",
        "texto": "Aumente um Atributo em 1 (até o máximo de 3).",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Atributo Aprimorado marcado ao menos uma vez",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "atributo-aprimorado"
        ]
      },
      {
        "id": "o-ultimo-pistoleiro",
        "nome": "O Último Pistoleiro",
        "custo": "3 Esperança, uma vez por combate",
        "texto": "No seu turno, sem gastar Ações, atire em até 5 inimigos diferentes que você consiga ver. Faça um ataque só (Tudo ou Nada): com 10+, todos são atingidos; com 7-9, metade deles (arredondada para cima), à sua escolha.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e Dança da Morte",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "danca-da-morte"
        ]
      },
      {
        "id": "bala-com-nome",
        "nome": "Bala com Nome",
        "custo": "3 Esperança, uma vez por sessão",
        "texto": "Antes de atirar num NPC Especial, diga o nome dele em voz alta. O tiro acerta sem rolar, causa o dobro do dano e você rola na tabela de Acerto Crítico. Não acumula com Matador de Lendas.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e Matador de Lendas",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "matador-de-lendas"
        ]
      },
      {
        "id": "lenda-viva",
        "nome": "Lenda Viva",
        "custo": "2 Esperança, uma vez por sessão",
        "texto": "Quando você **revela quem é** antes de uma briga começar, NPCs comuns de NdC 3 ou menos se rendem ou fogem sem lutar. NPCs Especiais ficam, mas perdem 1 Ação de Combate no primeiro turno.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e Sombra da Morte",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "sombra-da-morte"
        ]
      }
    ]
  },
  {
    "id": "estudioso",
    "nome": "O Estudioso",
    "descricao": "Os trilhos chegam todo dia um pouco mais longe, e com eles chegam o vapor, o telégrafo e a pólvora em barris. A maioria só vê fumaça e barulho. Você vê engrenagens, pressões, fórmulas e falhas. Pode ser um engenheiro da União Ferroviária ou um alquimista fugido da universidade: quando o motor quebra, o cofre não abre ou a ponte vai cair, é para você que todos olham.",
    "principal": "Intelecto e Atenção",
    "habilidades": [
      {
        "id": "mente-brilhante",
        "nome": "Mente Brilhante",
        "custo": "1 Esperança",
        "texto": "Quando você **estuda um mecanismo, um mistério ou um projeto** (o motor de um trem, um cofre, um veneno, uma planta de engenharia), role **+Intelecto**: com 10+, faça 3 perguntas; com 7-9, faça 1. Tenha Vantagem na próxima rolagem para agir sobre uma resposta.\n◎ Como isso funciona?\n◎ Como posso consertar ou fazer funcionar?\n◎ Como posso sabotar ou desativar?\n◎ O que está errado ou perigoso aqui?\n◎ Quem fez ou mexeu nisso por último?",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": true,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "bolsa-de-truques",
        "nome": "Bolsa de Truques",
        "custo": "1 uso da Bolsa",
        "texto": "Quando você **precisa de um item mundano específico**, gaste 1 uso da Bolsa para tirá-lo de lá: um pé de cabra pequeno, fósforos secos, arame, um frasco de ácido, uma lente, um pouco de pólvora. O item tem que caber numa bolsa e ser algo que você poderia ter comprado.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": true,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "engenharia-de-combate",
        "nome": "Engenharia de Combate",
        "custo": "1 Esperança",
        "texto": "Em combate, gaste 1 Movimento e 1 Ação para improvisar uma barricada com o que houver por perto (barris, carroças, sacos de grãos, trilhos soltos). Você e até 2 aliados ganham **+1 de Defesa** ali, além de qualquer outra cobertura, até a barricada ser destruída (3 Vida de dano).",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "especialista-em-explosivos",
        "nome": "Especialista em Explosivos",
        "custo": "1 uso da Bolsa por bomba",
        "texto": "Gaste 1 uso da Bolsa para montar uma dinamite ou uma bomba incendiária (1 Ação). Quando você Atira Bomba, não tem a penalidade de -1, e um Desastre não explode na sua mão (só falha). Contra NPCs comuns de NdC 1 e 2, a sua bomba ignora a cobertura.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "poliglota-do-oeste",
        "nome": "Poliglota do Oeste",
        "custo": "Permanente (sem custo)",
        "texto": "Você fala inglês, espanhol, alemão e francês, e entende algo das línguas de pelo menos duas Nações Nativas da região, do código Morse e da gíria dos fora-da-lei. Quando **decifra uma mensagem, código ou documento**, role +Intelecto: com 10+, você entende tudo; com 7-9, entende o essencial, mas um detalhe importante escapa.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "remendo-de-campo",
        "nome": "Remendo de Campo",
        "custo": "1 uso da Bolsa",
        "texto": "Em combate, gaste 2 Ações e 1 uso da Bolsa ao lado de um aliado ferido: ele recupera 1 Círculo de Vida. Uma vez por aliado por combate.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "caderno-de-anotacoes",
        "nome": "Caderno de Anotações",
        "custo": "1 Esperança",
        "texto": "Quando você **passa uma noite estudando o próximo desafio** (o mapa do forte, o horário do trem, os hábitos do vilão), role **+Intelecto**: com 10+, ganhe 3 Preparo; com 7-9, ganhe 1 Preparo. Durante a missão, gaste 1 Preparo para dar Vantagem a você ou a um aliado, ou para revelar que já tinha previsto algo (o Juiz diz o que isso permite).",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "mecanico-de-locomotiva",
        "nome": "Mecânico de Locomotiva",
        "custo": "1 Esperança para forçar a máquina (conduzir e consertar é permanente)",
        "texto": "Você sabe conduzir e consertar locomotivas, caldeiras e máquinas a vapor. Quando **força uma máquina além do limite** (mais velocidade, mais pressão, mais carga), role +Intelecto: com 10+, ela aguenta; com 7-9, aguenta, mas algo vai quebrar logo depois; com 6-, ela cede agora.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "olho-de-lupa",
        "nome": "Olho de Lupa",
        "custo": "1 Esperança",
        "texto": "Quando você faz um **Teste de Atenção**, pode rolar +Intelecto em vez de +Atenção, e pode perguntar também: \"Que pista física há aqui que os outros não notaram?\"",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "atributo-aprimorado",
        "nome": "Atributo Aprimorado",
        "custo": "Permanente (sem custo)",
        "texto": "Cada vez que escolher esta Habilidade, aumente um Atributo em 1 (até o máximo de 2) ou um Antecedente em 1 (até o máximo de 3).",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 2,
        "exige": []
      },
      {
        "id": "saquinhos-de-polvora",
        "nome": "Saquinhos de Pólvora",
        "custo": "1 uso da Bolsa",
        "texto": "Quando você **gasta 1 uso da Bolsa para criar uma distração** (fumaça, estalo, clarão, fedor), todos por perto ficam desorientados: inimigos têm -1 no próximo ataque e um aliado pode se mover sem ser alvo nesta rodada.",
        "grau": "Básica",
        "nivel": 2,
        "requisito": "nível 2+ e Especialista em Explosivos",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "especialista-em-explosivos"
        ]
      },
      {
        "id": "estudo-rapido",
        "nome": "Estudo Rápido",
        "custo": "1 Esperança",
        "texto": "Quando você **observa um inimigo ou um mecanismo por uma Ação**, pergunte ao Juiz: \"Qual é o ponto fraco?\" A resposta é verdadeira. Você e seus aliados causam +1 de dano no primeiro ataque que explorar esse ponto fraco.",
        "grau": "Básica",
        "nivel": 3,
        "requisito": "nível 3+ e Olho de Lupa",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "olho-de-lupa"
        ]
      },
      {
        "id": "conselho-sabio",
        "nome": "Conselho Sábio",
        "custo": "1 Esperança",
        "texto": "Quando você **orienta um aliado** (explica o plano, aponta o detalhe, grita a fórmula) e gasta 1 Esperança, ele rola com Vantagem (a ajuda normal de Vantagem custa 2). Conta como a sua ajuda nesta cena ou combate.",
        "grau": "Básica",
        "nivel": 3,
        "requisito": "nível 3+ e Caderno de Anotações",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "caderno-de-anotacoes"
        ]
      },
      {
        "id": "invencao-impossivel",
        "nome": "Invenção Impossível",
        "custo": "2 Esperança",
        "texto": "Quando você **passa dias numa oficina com sucata suficiente**, pode construir um protótipo que poucos no Oeste já viram, mas que a ciência da época permite (um fuzil com luneta de longo alcance, uma pistola automática como as que chegam do Estrangeiro, um carro a vapor, um alarme elétrico, um balão de observação). O Juiz diz 1 a 3 coisas que você precisa (uma peça, um teste, dinheiro, tempo). Quando conseguir, o aparelho funciona, até o primeiro Desastre.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Engenharia de Combate ou Mecânico de Locomotiva",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "mecanico-de-locomotiva",
          "engenharia-de-combate"
        ]
      },
      {
        "id": "segunda-intencao",
        "nome": "Segunda Intenção",
        "custo": "1 Esperança",
        "texto": "Quando você **desarma ou investiga uma armadilha com sucesso**, pode rearmá-la para o seu lado. Quando ela pegar um inimigo, causa o dano normal e ele perde o próximo turno.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Mente Brilhante",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "mente-brilhante"
        ]
      },
      {
        "id": "obra-prima",
        "nome": "Obra-prima",
        "custo": "Permanente (sem custo)",
        "texto": "O Grande Projeto conta como tendo 1 requisito a mais cumprido. Quando estiver pronto, você ganha uma Habilidade única criada com o Juiz.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Caderno de Anotações",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "caderno-de-anotacoes"
        ]
      },
      {
        "id": "nitroglicerina",
        "nome": "Nitroglicerina",
        "custo": "1 Esperança por bomba",
        "texto": "Suas bombas causam +2 de dano e o raio dobra (3 m). Gastar 2 usos da Bolsa cria uma carga capaz de derrubar uma ponte ou abrir um cofre de banco.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Especialista em Explosivos",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "especialista-em-explosivos"
        ]
      },
      {
        "id": "a-ciencia-salva",
        "nome": "A Ciência Salva",
        "custo": "1 Esperança",
        "texto": "Quando um aliado faz o Teste de Morte com você ao lado dele, ele rola com Vantagem. Com 7-9, ele não sofre a consequência permanente.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Remendo de Campo",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "remendo-de-campo"
        ]
      },
      {
        "id": "atributo-superior",
        "nome": "Atributo Superior",
        "custo": "Permanente (sem custo)",
        "texto": "Aumente um Atributo em 1 (até o máximo de 3).",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Atributo Aprimorado marcado ao menos uma vez",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "atributo-aprimorado"
        ]
      },
      {
        "id": "o-plano-do-professor",
        "nome": "O Plano do Professor",
        "custo": "3 Esperança, uma vez por sessão",
        "texto": "Antes de um confronto que você teve tempo de estudar, revele o que já tinha preparado: descreva até 3 preparativos (uma armadilha, uma ponte sabotada, a arma do vilão descarregada). Cada um funciona como um 10+ no momento certo. O Juiz pode vetar algo que você não teria como saber.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e Segunda Intenção",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "segunda-intencao"
        ]
      },
      {
        "id": "cirurgiao-de-guerra",
        "nome": "Cirurgião de Guerra",
        "custo": "2 Esperança e 1 uso da Bolsa, uma vez por sessão",
        "texto": "Quando um aliado ao seu lado **falha no Teste de Morte**, ele não morre: fica fora do combate e sofre a consequência permanente. Não funciona se ele já tiver feito um Teste de Morte neste combate.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e A Ciência Salva",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "a-ciencia-salva"
        ]
      },
      {
        "id": "genio-do-seculo",
        "nome": "Gênio do Século",
        "custo": "Permanente (sem custo)",
        "texto": "Seus protótipos não quebram no primeiro Desastre: só quebram se o Juiz gastar 2 Medo. Você pode manter dois protótipos funcionando ao mesmo tempo.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e Invenção Impossível",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "invencao-impossivel"
        ]
      }
    ]
  },
  {
    "id": "combatente",
    "nome": "O Combatente",
    "descricao": "Os trilhos rasgam a pradaria, os bisões somem, as cidades brotam onde antes havia caça e água limpa. Você não aceita isso calado. Pode ser filho de um povo que estava aqui muito antes da ferrovia, ou um forasteiro que trocou a cidade pelo ermo. Você confia no instinto, lê o vento e a terra, e luta do jeito que seus mestres ensinaram.",
    "principal": "Físico e Tradição (ou Suor)",
    "habilidades": [
      {
        "id": "passos-sem-rastro",
        "nome": "Passos sem Rastro",
        "custo": "1 Esperança por cena",
        "texto": "Quando você **se move pela natureza** (montanhas, matas, pradarias, acampamentos), não faz barulho e não deixa pegadas, a menos que queira. Testes para se esconder ou se esgueirar no ermo têm Vantagem. Quando você pisaria numa armadilha de solo, o Juiz deve dar uma pista antes; se mesmo assim ela disparar, você faz o Teste de Resistência com Vantagem.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": true,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "companheiro-animal",
        "nome": "Companheiro Animal",
        "custo": "Permanente (sem custo)",
        "texto": "Você tem um companheiro animal extremamente leal. Veja **Companheiro Animal** acima.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": true,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "armas-da-natureza",
        "nome": "Armas da Natureza",
        "custo": "1 Esperança por combate",
        "texto": "Quando você luta com armas rústicas ou de caça (machadinha, faca, lança, arco, tacape), causa +1 de dano. Com 10+ num ataque corpo a corpo com elas, você pode causar o dano em Vida em vez de Dor.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "medicina-da-terra",
        "nome": "Medicina da Terra",
        "custo": "1 Esperança",
        "texto": "Durante um descanso, quando você **trata os aliados com ervas, cataplasmas e fumaça**, role **+Tradição**: com 10+, cada aliado recupera +1 Círculo de Vida além do normal e é curado de um veneno ou doença; com 7-9, só um aliado à sua escolha recebe esses benefícios; com 6-, as ervas certas não estão por perto, e você vai precisar buscá-las.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "o-proprio-predador",
        "nome": "O Próprio Predador",
        "custo": "1 Esperança",
        "texto": "Quando você **intimida alguém com força bruta ou ameaça selvagem**, faça o Teste de Negócios com +Físico em vez de +Negócios, e com Vantagem.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "olhos-da-mata",
        "nome": "Olhos da Mata",
        "custo": "1 Esperança",
        "texto": "Quando você faz um **Teste de Atenção** na natureza, role +Tradição em vez de +Atenção e pode perguntar também: \"O que os animais sabem que eu não sei?\"",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "cavaleiro-das-planicies",
        "nome": "Cavaleiro das Planícies",
        "custo": "1 Esperança por combate",
        "texto": "Quando você **atira ou luta montado**, não tem penalidade e pode gastar 1 Movimento para se pendurar ao lado do cavalo: sua Defesa sobe +1 até seu próximo turno (o cavalo vira cobertura).",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "sobrevivente",
        "nome": "Sobrevivente",
        "custo": "1 Esperança",
        "texto": "Quando você **passa um dia caçando ou coletando no ermo**, role +Tradição: com 10+, comida e água para todo o bando e algo a mais (peles, ervas, uma pista); com 7-9, comida e água para todo o bando; com 6-, só para você, e algo encontrou vocês.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "atributo-aprimorado",
        "nome": "Atributo Aprimorado",
        "custo": "Permanente (sem custo)",
        "texto": "Cada vez que escolher esta Habilidade, aumente um Atributo em 1 (até o máximo de 2) ou um Antecedente em 1 (até o máximo de 3).",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 2,
        "exige": []
      },
      {
        "id": "grito-de-guerra",
        "nome": "Grito de Guerra",
        "custo": "1 Esperança",
        "texto": "Quando você **entra em combate com um grito de guerra**, gaste 1 Esperança: todos os inimigos que ouvirem e forem NPCs comuns têm -1 nos ataques na primeira rodada, e você tem +1 Movimento.",
        "grau": "Básica",
        "nivel": 2,
        "requisito": "nível 2+ e O Próprio Predador",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "o-proprio-predador"
        ]
      },
      {
        "id": "lacos-com-o-companheiro",
        "nome": "Laços com o Companheiro",
        "custo": "Permanente (sem custo)",
        "texto": "Seu companheiro ganha mais 1 Truque e +2 Vida. Ele sempre encontra você, onde quer que esteja, e você reconhece de longe o som dele pedindo ajuda.",
        "grau": "Básica",
        "nivel": 2,
        "requisito": "nível 2+ e Companheiro Animal",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "companheiro-animal"
        ]
      },
      {
        "id": "ler-o-rastro",
        "nome": "Ler o Rastro",
        "custo": "1 Esperança",
        "texto": "Quando você **examina um rastro** (pegadas, cascos, galhos quebrados, restos de fogueira), role **+Tradição**: com 10+, faça 3 perguntas; com 7-9, faça 1. A resposta é verdadeira, mas o rastro não leva você até eles: segui-lo ainda depende da viagem e de outros Testes. Tenha Vantagem na próxima rolagem para agir sobre uma resposta.\n◎ Quantos são, e estão a pé, a cavalo ou de carroça?\n◎ Há quanto tempo passaram por aqui?\n◎ Alguém está ferido, cansado ou carregando peso?\n◎ Para onde parecem estar indo?\n◎ O que tentaram esconder ou deixar para trás?",
        "grau": "Básica",
        "nivel": 3,
        "requisito": "nível 3+ e Olhos da Mata",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "olhos-da-mata"
        ]
      },
      {
        "id": "resistencia-ancestral",
        "nome": "Resistência Ancestral",
        "custo": "1 Esperança por combate",
        "texto": "Quando você luta **em campo aberto, na natureza**, reduza em 1 o dano de armas de fogo que você sofre (mínimo 0; se reduzir a 0, você risca 1 Dor no lugar).",
        "grau": "Básica",
        "nivel": 3,
        "requisito": "nível 3+ e Sobrevivente",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "sobrevivente"
        ]
      },
      {
        "id": "besta-lendaria",
        "nome": "Besta Lendária",
        "custo": "Permanente (sem custo)",
        "texto": "Seu companheiro se torna um alfa destemido: ataca como NdC 4 (+2), tem +2 Vida e 2 Ações por turno, causa dano em Vida (2 Vida) e nunca foge. Quando ele acerta um NPC comum com 10+, o NPC sai do combate (fugindo, caído ou aterrorizado).",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Laços com o Companheiro",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "lacos-com-o-companheiro"
        ]
      },
      {
        "id": "chamado-da-terra",
        "nome": "Chamado da Terra",
        "custo": "3 Esperança",
        "texto": "Uma vez por sessão, quando você **usa o terreno contra os inimigos** (atrai os perseguidores para o leito seco antes da enchente, espanta a manada de bisões na direção deles, leva a luta para dentro da tempestade de areia que você viu chegando), gaste 3 Esperança e descreva o que você previu. Até o fim da cena, você e seus aliados têm Vantagem em tudo que essa situação favorecer, e os inimigos têm Desvantagem. Não é magia: é você conhecendo a terra melhor do que eles.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Sobrevivente",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "sobrevivente"
        ]
      },
      {
        "id": "um-com-a-terra",
        "nome": "Um com a Terra",
        "custo": "1 Esperança",
        "texto": "Quando você **para e fica imóvel na natureza**, ninguém consegue ver você a menos que tropece em você. Você pode atacar de lá: o primeiro ataque pega o alvo desprevenido (Defesa -2).",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Passos sem Rastro",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "passos-sem-rastro"
        ]
      },
      {
        "id": "furia-do-urso",
        "nome": "Fúria do Urso",
        "custo": "1 Esperança",
        "texto": "Quando você **é ferido em combate corpo a corpo**, seu próximo ataque contra quem te feriu tem Vantagem e +2 de dano.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Armas da Natureza",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "armas-da-natureza"
        ]
      },
      {
        "id": "guardiao-do-vale",
        "nome": "Guardião do Vale",
        "custo": "Permanente (sem custo)",
        "texto": "Escolha um lugar (um vale, um rio, uma montanha) que você jurou proteger. Lá, você e seus aliados têm +1 de Defesa, e você sempre sabe quando um estranho entra.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Olhos da Mata",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "olhos-da-mata"
        ]
      },
      {
        "id": "atributo-superior",
        "nome": "Atributo Superior",
        "custo": "Permanente (sem custo)",
        "texto": "Aumente um Atributo em 1 (até o máximo de 3).",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Atributo Aprimorado marcado ao menos uma vez",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "atributo-aprimorado"
        ]
      },
      {
        "id": "espirito-da-matilha",
        "nome": "Espírito da Matilha",
        "custo": "1 Esperança por combate",
        "texto": "Uma vez por turno, quando você acerta um inimigo, seu companheiro ataca o mesmo alvo na hora, com Vantagem e sem gastar Ações dele.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e Besta Lendária",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "besta-lendaria"
        ]
      },
      {
        "id": "senhor-da-terra",
        "nome": "Senhor da Terra",
        "custo": "Permanente (melhora Chamado da Terra)",
        "texto": "Chamado da Terra passa a custar 2 Esperança e pode ser usado duas vezes por sessão.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e Chamado da Terra",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "chamado-da-terra"
        ]
      },
      {
        "id": "fera-indomavel",
        "nome": "Fera Indomável",
        "custo": "2 Esperança, uma vez por combate",
        "texto": "Quando sua Vida chega a 0, você não cai ainda: continua lutando até o fim do seu próximo turno, com +1 Ação de Combate. Depois disso, faça o Teste de Morte normalmente.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e Fúria do Urso",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "furia-do-urso"
        ]
      }
    ]
  },
  {
    "id": "enganador",
    "nome": "O Enganador",
    "descricao": "Toda cidade nova tem um banco cheio, um salão com mesa de pôquer e um bando de otários esperando para serem enganados. Charme, charlatanismo, cartas marcadas e mãos leves: você é o motivo pelo qual ninguém confia em forasteiros. Sempre tem uma carta (ou uma faca) na manga, e quando tudo dá errado, já está no próximo trem.",
    "principal": "Velocidade e Negócios",
    "habilidades": [
      {
        "id": "lingua-de-prata",
        "nome": "Língua de Prata",
        "custo": "1 Esperança (Vantagem) ou 2 Esperança (crença absurda)",
        "texto": "Quando você **mente, chantageia ou seduz** para conseguir algo, faça o Teste de Negócios com Vantagem.\nAlém disso, gastando 2 Esperança, você faz um NPC acreditar por um momento em algo absurdo: que o documento falso é verdadeiro, que o tiro veio do outro lado, que você está do lado dele. O efeito dura até ele ter um bom motivo para duvidar.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": true,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "dedos-leves",
        "nome": "Dedos Leves",
        "custo": "1 Esperança",
        "texto": "Quando você **afana ou planta um objeto pequeno** em alguém, ninguém percebe na hora, a não ser que esteja olhando direto para as suas mãos. Se estiver, role **+Roubo**: com 10+, ninguém percebe mesmo assim; com 7-9, você consegue, mas alguém vai perceber depois, ou desconfia agora (escolha).",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": true,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "o-prodigo-retornou",
        "nome": "O Pródigo Retornou",
        "custo": "1 Esperança",
        "texto": "Quando você **chega numa cidade**, role **+Negócios**: com 10+, você conhece alguém ali (um velho parceiro de crime) que te dá abrigo e algo útil; com 7-9, você conhece alguém, mas ele vai cobrar um favor que você não vai gostar; com 6-, alguém te reconhece, e não é um amigo.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "um-rosto-na-multidao",
        "nome": "Um Rosto na Multidão",
        "custo": "1 Esperança",
        "texto": "Quando você **veste as roupas de alguém e imita os modos dele**, passa por essa pessoa diante de guardas, multidões e estranhos, sem rolar. Diante de quem conhece bem a pessoa, role +Negócios: com 10+, engana; com 7-9, engana por pouco tempo, ou alguém fica desconfiado. Crie uma nova identidade falsa a cada uso.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "verdade-ou-consequencia",
        "nome": "Verdade ou Consequência",
        "custo": "1 Esperança",
        "texto": "Quando você **conversa olhando nos olhos de alguém**, role **+Intelecto**: com 10+, faça 2 perguntas; com 7-9, faça 1. A resposta é verdadeira.\n◎ Você está mentindo para mim?\n◎ O que você está escondendo?\n◎ O que você quer de verdade?\n◎ Do que você tem medo?",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "coldre-de-sabao",
        "nome": "Coldre de Sabão",
        "custo": "1 Esperança",
        "texto": "Na iniciativa, você puxa 2 cartas e escolhe uma (não acumula com outros efeitos que puxam cartas extras). Pode dar a outra carta a um aliado, que a usa no lugar da dele.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "fuga-pelos-fundos",
        "nome": "Fuga pelos Fundos",
        "custo": "1 Esperança",
        "texto": "Quando você **foge de uma situação ruim** (uma briga, uma prisão, um golpe que deu errado), faça o Teste (Suor, Roubo ou Montaria) com Vantagem. Em combate, você pode Fugir gastando só os seus Movimentos, sem as Ações.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "labia-de-vendedor",
        "nome": "Lábia de Vendedor",
        "custo": "Permanente (sem custo)",
        "texto": "Quando você **compra ou vende** algo comum, consegue um preço 25% melhor. Quando você **vende algo que não vale nada** (um tônico, um mapa do tesouro, uma mina sem ouro), role +Negócios: com 10+, vende pelo preço que pedir; com 7-9, vende, mas o comprador vai descobrir logo.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "cara-de-pau",
        "nome": "Cara de Pau",
        "custo": "1 Esperança",
        "texto": "Quando você **é pego no flagra**, role **+Coragem**: com 10+, você inventa uma desculpa tão boa que todos acreditam; com 7-9, eles acreditam por enquanto, mas alguém vai investigar.",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 1,
        "exige": []
      },
      {
        "id": "atributo-aprimorado",
        "nome": "Atributo Aprimorado",
        "custo": "Permanente (sem custo)",
        "texto": "Cada vez que escolher esta Habilidade, aumente um Atributo em 1 (até o máximo de 2) ou um Antecedente em 1 (até o máximo de 3).",
        "grau": "Básica",
        "nivel": 1,
        "requisito": "",
        "inicial": false,
        "vezes": 2,
        "exige": []
      },
      {
        "id": "amigos-em-todo-lugar",
        "nome": "Amigos em Todo Lugar",
        "custo": "Permanente (sem custo)",
        "texto": "Escolha mais 2 Velhos Parceiros. Quando você **procura um Velho Parceiro**, role +Negócios: com 10+, ele ajuda sem pedir nada agora; com 7-9, ele ajuda, mas quer algo em troca.",
        "grau": "Básica",
        "nivel": 2,
        "requisito": "nível 2+ e O Pródigo Retornou",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "o-prodigo-retornou"
        ]
      },
      {
        "id": "ataque-sacana",
        "nome": "Ataque Sacana",
        "custo": "1 Esperança",
        "texto": "Quando você **ataca alguém desprevenido** (pelas costas, das sombras, durante um falso aperto de mão), tem Vantagem e causa +2 de dano. Com uma faca ou garrucha, o dano vai sempre para a Vida.",
        "grau": "Básica",
        "nivel": 3,
        "requisito": "nível 3+ e Coldre de Sabão",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "coldre-de-sabao"
        ]
      },
      {
        "id": "plano-b",
        "nome": "Plano B",
        "custo": "1 Esperança",
        "texto": "Quando **algo dá errado num golpe ou numa missão**, gaste 1 Esperança e conte o que você tinha preparado antes: uma corda na janela, um suborno no guarda, uma arma escondida no banheiro. Se fizer sentido, é verdade. Se for algo grande, o Juiz pode pedir um Teste para ver se o preparo funcionou.",
        "grau": "Básica",
        "nivel": 3,
        "requisito": "nível 3+ e Cara de Pau",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "cara-de-pau"
        ]
      },
      {
        "id": "a-grande-farsa",
        "nome": "A Grande Farsa",
        "custo": "2 Esperança",
        "texto": "Quando você **assume a vida de alguém importante** (um ricaço, um prefeito, um barão da ferrovia) e passa ao menos um dia se preparando, todos acreditam que você é o verdadeiro, ignorando inconsistências óbvias, até que alguém que conhece de verdade a pessoa apareça.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Um Rosto na Multidão",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "um-rosto-na-multidao"
        ]
      },
      {
        "id": "sorte-do-diabo",
        "nome": "Sorte do Diabo",
        "custo": "2 Esperança",
        "texto": "Uma vez por sessão, quando algo resultaria na sua morte certa, prisão perpétua ou desastre absoluto, você descobre uma saída milagrosa de última hora: a bala bate na moeda no bolso, a corda da forca arrebenta, o xerife é seu primo. O Juiz ganha 2 Medo.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Fuga pelos Fundos ou Cara de Pau",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "fuga-pelos-fundos",
          "cara-de-pau"
        ]
      },
      {
        "id": "o-golpe-perfeito",
        "nome": "O Golpe Perfeito",
        "custo": "2 Esperança",
        "texto": "Quando você **planeja um golpe com o bando** e passa ao menos uma noite preparando, ganhe 3 Plano B grátis para esse golpe (não custam Esperança).",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Plano B",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "plano-b"
        ]
      },
      {
        "id": "rei-do-submundo",
        "nome": "Rei do Submundo",
        "custo": "1 Esperança",
        "texto": "Em qualquer cidade, o submundo sabe quem você é. Quando você **pede um favor ao crime organizado**, você o recebe, mas eles vão lembrar.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Amigos em Todo Lugar",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "amigos-em-todo-lugar"
        ]
      },
      {
        "id": "mao-no-baralho",
        "nome": "Mão no Baralho",
        "custo": "2 Esperança",
        "texto": "Nos Duelos, uma vez por duelo, depois que as cartas da mesa estiverem abertas, troque uma carta da sua mão por qualquer carta descartada. Se o rival for um PJ, ele pode gastar 2 Esperança para te pegar no ato: o duelo acaba e você leva o tiro como se tivesse desistido.",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Coldre de Sabão",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "coldre-de-sabao"
        ]
      },
      {
        "id": "atributo-superior",
        "nome": "Atributo Superior",
        "custo": "Permanente (sem custo)",
        "texto": "Aumente um Atributo em 1 (até o máximo de 3).",
        "grau": "Avançada",
        "nivel": 5,
        "requisito": "nível 5+ e Atributo Aprimorado marcado ao menos uma vez",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "atributo-aprimorado"
        ]
      },
      {
        "id": "o-golpe-do-seculo",
        "nome": "O Golpe do Século",
        "custo": "3 Esperança, uma vez por arco da campanha",
        "texto": "Quando o bando executa um golpe contra um alvo enorme (um banco, um barão, a companhia da ferrovia) seguindo o seu plano, o golpe dá certo no essencial. O Juiz escolhe uma única complicação para vocês resolverem depois.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e O Golpe Perfeito",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "o-golpe-perfeito"
        ]
      },
      {
        "id": "o-homem-de-mil-nomes",
        "nome": "O Homem de Mil Nomes",
        "custo": "2 Esperança, uma vez por sessão",
        "texto": "Revele que um NPC que falou com o grupo nesta sessão era você disfarçado, desde que você pudesse estar fora de cena naquele momento. Tudo o que esse NPC soube ou fez, você soube ou fez.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e A Grande Farsa",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "a-grande-farsa"
        ]
      },
      {
        "id": "a-casa-sempre-ganha",
        "nome": "A Casa Sempre Ganha",
        "custo": "Permanente (sem custo)",
        "texto": "Nos Duelos, você vê uma carta da mão do rival antes das apostas, e pode usar Mão no Baralho duas vezes por duelo.",
        "grau": "Lendária",
        "nivel": 7,
        "requisito": "nível 7+ e Mão no Baralho",
        "inicial": false,
        "vezes": 1,
        "exige": [
          "mao-no-baralho"
        ]
      }
    ]
  }
];

export const classePorId = (id: string | null | undefined) => CLASSES.find((c) => c.id === id) ?? null;
