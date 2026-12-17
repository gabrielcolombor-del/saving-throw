/*
 * Escolhas da criação de personagem de cada classe (Origem, Instinto, Aparência, Posses Especiais
 * e Trilha de Redenção), tiradas das fichas revisadas (WWE/revisado/fichas/ficha_*.md).
 * Gerado por WWE/artefato/gerar_site.py: ao mudar uma ficha, gere de novo.
 */

export type Origem = { id: string; nome: string; texto: string; habilidade: string | null; pergunta: boolean };
export type Instinto = { nome: string; texto: string };
export type Posse = { nome: string; texto: string };
export type Trilha = { tema: string; frase: string; regra: string; passos: string[]; redencao: string };
export type EscolhasClasse = {
  origens: Origem[];
  instintos: Instinto[];
  /** A ficha tem a linha em branco para o jogador escrever o próprio Instinto. */
  instintoLivre: boolean;
  /** Uma lista por linha da Aparência: escolha 1 em cada. */
  aparencia: string[][];
  possesQtd: number;
  posses: Posse[];
  trilha: Trilha;
};

export const ESCOLHAS: Record<string, EscolhasClasse> = {
  "chefe": {
    "origens": [
      {
        "id": "filho-da-cidade",
        "nome": "Filho da cidade",
        "texto": "Você cresceu aqui, de uma família antiga. Alguns dos maiores nomes da história da cidade (fundadores, o primeiro xerife, o dono do primeiro armazém) estão na sua árvore genealógica. Todos aceitam sua autoridade sem discutir, e sua Gangue é uma instituição respeitada na cidade.\nVocê começa com a Habilidade **Gangue Veterana**, além dos Habilidades usuais. Marque-a agora.\nQuando você cria sua Gangue, ela recebe automaticamente o rótulo respeitada (além das escolhas usuais e das de Gangue Veterana).",
        "habilidade": "gangue-veterana",
        "pergunta": false
      },
      {
        "id": "ex-fora-da-lei",
        "nome": "Ex-fora-da-lei",
        "texto": "Antes de chegar aqui, você liderava um bando de malfeitores: assaltantes de trem, ladrões de gado ou pistoleiros de aluguel. Mas algo mudou. Um momento de verdade fez você e parte dos seus seguidores largarem aquela vida. E, por algum motivo, esta cidade acolheu vocês.\nQuando você recorre ao seu passado sangrento para fazer um **Teste de Tradição**, pode rolar **+Violência** em vez de +Tradição. Se fizer isso, o Juiz pergunta quem você prejudicou naquela época, ou quem ainda guarda rancor. Responda na hora.\nQuando você cria sua Gangue, ela recebe automaticamente o rótulo pistoleiros (além das escolhas usuais).",
        "habilidade": null,
        "pergunta": false
      },
      {
        "id": "lenda-viva",
        "nome": "Lenda viva",
        "texto": "Você é um líder nato: suas palavras inspiram, seus planos vencem o dia, seus feitos são contados de salão em salão. Foi herói de guerra? Xerife famoso numa cidade grande? Ou é simplesmente o campeão de que esta terra precisa nestes tempos difíceis?\nVocê começa com a Habilidade **Nós, Poucos e Bons**, além dos Habilidades usuais. Marque-a agora.\nQuando você cria sua Gangue, ela recebe automaticamente o rótulo devotada (além das escolhas usuais).",
        "habilidade": "nos-poucos-e-bons",
        "pergunta": false
      }
    ],
    "instintos": [
      {
        "nome": "Autoridade",
        "texto": "assumir o comando e impor seu peso."
      },
      {
        "nome": "Cautela",
        "texto": "manter todos em segurança, agonizar sobre as decisões."
      },
      {
        "nome": "Ambição",
        "texto": "assumir cada vez mais responsabilidade e poder."
      },
      {
        "nome": "Honra",
        "texto": "cumprir a palavra, seguir um código."
      },
      {
        "nome": "Crueldade",
        "texto": "fazer o que for preciso para vencer ou sobreviver."
      }
    ],
    "instintoLivre": true,
    "aparencia": [
      [
        "jovem atrevido",
        "experiente e sóbrio",
        "grisalho"
      ],
      [
        "voz clara",
        "voz trovejante",
        "voz rouca"
      ],
      [
        "cenho severo",
        "queixo duro",
        "sorriso de quem sabe demais"
      ],
      [
        "estrela no peito",
        "impecável",
        "casaco gasto de poeira"
      ]
    ],
    "possesQtd": 2,
    "posses": [
      {
        "nome": "Maleta de barbeiro-cirurgião",
        "texto": "categute, bandagens, láudano, casca de salgueiro, ◇ serrote de ossos. Uma vez por descanso, você trata um ferido como se tivesse 2 em Medicina."
      },
      {
        "nome": "Alambique e uísque contrabandeado",
        "texto": "garrafas de uísque bom (◯◯ usos, cada uso dá Vantagem num Teste de Negócios), tubos de cobre, ◇◇ barris."
      },
      {
        "nome": "Ferramentas de agrimensor da ferrovia",
        "texto": "trena, prumo, ◇ teodolito, talhas e moitões, mapas das concessões."
      },
      {
        "nome": "Estrela, bandeira ou marca pessoal",
        "texto": "quando você a **exibe ou revela de forma dramática**, sua Gangue recebe +1 Lealdade (máximo 3)."
      },
      {
        "nome": "Material de escrivão e telégrafo",
        "texto": "papel, tinta, carimbos, ◇ um livro de ocorrências, código Morse."
      },
      {
        "nome": "Armas de guerra",
        "texto": "escolha até 3 (agora ou depois)\n☐ ◇ Carabina de repetição (longe, 3 Vida)\n☐ ◇◇ Espingarda de cano duplo (perto 2 Vida, longe 1 Vida)\n☐ ◇ Sabre de cavalaria (perto, 1 Vida, +1 dano montado)\n☐ ◇ Revólver de oficial (perto, 1 Vida, ◯ pouca munição, ◯ sem munição)"
      }
    ],
    "trilha": {
      "tema": "Remorso",
      "frase": "Eu falhei com ______________ quando ______________, e gente morreu por minha causa.",
      "regra": "Os passos 1 a 5 podem vir em qualquer ordem. Quando você der um passo, a mesa combina na hora se ele valeu; se valeu, marque e ganhe **1 Carta de Sina** (conta no máximo de 2 por sessão).",
      "passos": [
        "**Passo 1:** Admitir a verdade sobre o que aconteceu para alguém do bando.",
        "**Passo 2:** Proteger um parente de quem morreu, sem pedir nada em troca.",
        "**Passo 3:** Recusar uma ordem ou um acordo que repetiria o mesmo erro.",
        "**Passo 4:** Voltar a ______________ e encarar quem ainda te culpa.",
        "**Passo 5:** Arriscar a própria vida por alguém da sua Gangue.",
        "**Passo 6 (sempre o último):** Enfrentar a causa do que deu errado e decidir o destino dela diante de testemunhas."
      ],
      "redencao": "**Redenção:** ao marcar o passo 6, ganhe +1 Habilidade, +2 Círculos de Vida e passe a puxar 1 carta a mais na iniciativa, ficando com a melhor. Depois, se a história pedir, comece uma Trilha nova com o Juiz."
    }
  },
  "pistoleiro": {
    "origens": [
      {
        "id": "cacador-de-recompensas",
        "nome": "Caçador de recompensas",
        "texto": "Você vive dos cartazes de \"Procurado\". Conhece xerifes em meia dúzia de condados e sabe o preço de cada cabeça na região.\nQuando você chega a uma cidade com escritório do xerife ou estação de telégrafo, pode perguntar ao Juiz: \"Quem tem a cabeça a prêmio por aqui, e quanto vale?\" A resposta é verdadeira. Comece com a Habilidade **Faro de Caçador**.",
        "habilidade": "faro-de-cacador",
        "pergunta": false
      },
      {
        "id": "veterano-da-guerra",
        "nome": "Veterano da guerra",
        "texto": "Você lutou na guerra, e a guerra nunca saiu de você. Sabe o que é marchar com fome, dormir na lama e ver o amigo do lado cair.\nVocê tem +1 Círculo de Vida. Quando você faz um **Teste de Atenção** num combate, pode rolar +Violência em vez de +Atenção.",
        "habilidade": null,
        "pergunta": false
      },
      {
        "id": "duelista-famoso",
        "nome": "Duelista famoso",
        "texto": "Seu nome corre pelos salões, e às vezes chega antes de você. Jovens querem te desafiar, xerifes querem te ver longe e jornais inventam histórias.\nQuando alguém reconhece você, escolha: ele te teme (Vantagem para intimidá-lo) ou te admira (Vantagem nos Testes de Negócios). Comece com a Habilidade **Encarar o Rival**.",
        "habilidade": "encarar-o-rival",
        "pergunta": false
      }
    ],
    "instintos": [
      {
        "nome": "Vingança",
        "texto": "nenhuma dívida de sangue fica sem cobrança."
      },
      {
        "nome": "Orgulho",
        "texto": "provar que é o mais rápido do Oeste."
      },
      {
        "nome": "Sobrevivência",
        "texto": "atirar primeiro, perguntar depois e estar vivo amanhã."
      },
      {
        "nome": "Proteção",
        "texto": "ser a arma de quem não tem uma."
      },
      {
        "nome": "Adrenalina",
        "texto": "viver para o próximo tiroteio."
      }
    ],
    "instintoLivre": true,
    "aparencia": [
      [
        "jovem e nervoso",
        "marcado por cicatrizes",
        "velho e lento (só de andar)"
      ],
      [
        "olhar frio",
        "olhar cansado",
        "olhar inquieto"
      ],
      [
        "chapéu de aba larga",
        "poncho surrado",
        "terno preto empoeirado"
      ],
      [
        "coldre baixo na coxa",
        "dois coldres cruzados",
        "arma escondida no casaco"
      ]
    ],
    "possesQtd": 2,
    "posses": [
      {
        "nome": "Cinturão de balas cheio",
        "texto": "36 balas de revólver que não ocupam espaço, e você nunca fica sem munição fora de combate."
      },
      {
        "nome": "Luneta de latão",
        "texto": "com ela, você vê detalhes a até 300 m e tem Vantagem nos Testes de Atenção à distância."
      },
      {
        "nome": "Cavalo de raça",
        "texto": "sua montaria começa com 4 pontos em vez de 3 e Fidelidade 2."
      },
      {
        "nome": "Maço de cartazes de \"Procurado\"",
        "texto": "rostos, nomes, valores e o último lugar onde cada um foi visto."
      },
      {
        "nome": "Garrafa de uísque e baralho marcado",
        "texto": "◯◯ usos; cada uso dá Vantagem num Teste de Negócios ou de jogo de cartas."
      },
      {
        "nome": "Segunda arma",
        "texto": "uma ◇ garrucha escondida na bota (perto, 2 Vida, 1 bala) ou uma ◇ faca de arremesso (perto, 3 Dor)."
      }
    ],
    "trilha": {
      "tema": "Vingança",
      "frase": "Preciso acertar as contas com ______________, que ______________ ______________.",
      "regra": "Os passos 1 a 5 podem vir em qualquer ordem. Quando você der um passo, a mesa combina na hora se ele valeu; se valeu, marque e ganhe **1 Carta de Sina** (conta no máximo de 2 por sessão).",
      "passos": [
        "**Passo 1:** Colocar o bando em perigo por causa da vingança, e admitir isso.",
        "**Passo 2:** Ajudar outra vítima de ______________.",
        "**Passo 3:** Ir ao último lugar onde ______________ foi visto.",
        "**Passo 4:** Poupar um inimigo que merecia morrer.",
        "**Passo 5:** Descobrir algo sobre ______________ que muda o que você sente.",
        "**Passo 6 (sempre o último):** Ficar frente a frente com ______________ e escolher: puxar o gatilho ou baixar a arma."
      ],
      "redencao": "**Redenção:** ao marcar o passo 6, ganhe +1 Habilidade, +2 Círculos de Vida e passe a puxar 1 carta a mais na iniciativa, ficando com a melhor. Depois, se a história pedir, comece uma Trilha nova com o Juiz."
    }
  },
  "combatente": {
    "origens": [
      {
        "id": "filho-das-nacoes",
        "nome": "Filho das nações",
        "texto": "Você pertence a um dos povos que vivem nestas terras há gerações. Aprendeu com os mais velhos a caçar, curar e honrar a terra. A ferrovia ameaça tudo o que seu povo é.\nComece com a Habilidade **Medicina da Terra**. Quando você faz um **Teste de Tradição** sobre a natureza, a região ou os povos daqui, tem Vantagem. Qual é o seu povo? __________",
        "habilidade": "medicina-da-terra",
        "pergunta": true
      },
      {
        "id": "criado-no-ermo",
        "nome": "Criado no ermo",
        "texto": "Você foi abandonado, ficou órfão ou fugiu ainda criança, e cresceu entre caçadores, tramperos ou sozinho no mato. A cidade te dá dor de cabeça.\nQuando você **se move pela natureza**, nunca se perde e sempre encontra água e abrigo. **Passos sem Rastro** também vale para quem viaja com você (até 3 pessoas).",
        "habilidade": null,
        "pergunta": false
      },
      {
        "id": "desertor-da-cavalaria",
        "nome": "Desertor da cavalaria",
        "texto": "Você vestiu o uniforme azul e lutou do lado da ferrovia e do governo, até ver algo que não conseguiu engolir. Desertou. Agora caçam você.\nVocê conhece as táticas, as patentes e os fortes do exército. Quando você faz um **Teste de Atenção** contra soldados ou homens da ferrovia, faça uma pergunta extra, mesmo com 6-. O que fez você desertar? __________",
        "habilidade": null,
        "pergunta": true
      }
    ],
    "instintos": [
      {
        "nome": "Preservação",
        "texto": "proteger a terra, os animais e a água."
      },
      {
        "nome": "Fúria",
        "texto": "fazer pagar quem destrói o que é sagrado."
      },
      {
        "nome": "Liberdade",
        "texto": "nunca usar corrente, cerca ou uniforme."
      },
      {
        "nome": "Tradição",
        "texto": "honrar os ancestrais e os velhos costumes."
      },
      {
        "nome": "Proteção",
        "texto": "defender os seus a qualquer preço."
      }
    ],
    "instintoLivre": true,
    "aparencia": [
      [
        "jovem e atento",
        "maduro e calmo",
        "velho e duro como couro"
      ],
      [
        "olhar de caçador",
        "olhar de quem já perdeu tudo",
        "olhar sereno"
      ],
      [
        "cicatrizes de garras",
        "pinturas ou tatuagens",
        "pele curtida de sol"
      ],
      [
        "roupas de couro",
        "uniforme velho sem insígnias",
        "manta e chapéu gasto"
      ]
    ],
    "possesQtd": 2,
    "posses": [
      {
        "nome": "Arco longo e aljava",
        "texto": "◇ arco (longe, 1 Vida, silencioso), ◯◯◯ flechas especiais (incendiárias ou envenenadas)."
      },
      {
        "nome": "Machadinha e faca de esfolar",
        "texto": "◇ machadinha (perto, 1 Vida, pode ser arremessada), ◇ faca (perto, 3 Dor)."
      },
      {
        "nome": "Bolsa de ervas e raízes",
        "texto": "◯◯◯ usos; cada uso trata um veneno ou dá +1 Vida durante um descanso."
      },
      {
        "nome": "Cavalo sem sela",
        "texto": "sua montaria começa com Fidelidade 3. Você cavalga sem sela e sem rédeas como se tivesse ambas."
      },
      {
        "nome": "Peles e couro curtido",
        "texto": "você não sofre com frio ou calor extremos e pode trocar peles por $30 em qualquer entreposto."
      },
      {
        "nome": "Amuleto de família",
        "texto": "quando você **o segura antes de uma decisão difícil**, pode perguntar ao Juiz \"O que os mais velhos me ensinaram sobre isso?\". O Juiz responde com um conselho ou lembrança útil e verdadeira."
      }
    ],
    "trilha": {
      "tema": "Perda",
      "frase": "Perdi ______________ (terra, povo ou família) para ______________, e não fiz nada para impedir.",
      "regra": "Os passos 1 a 5 podem vir em qualquer ordem. Quando você der um passo, a mesa combina na hora se ele valeu; se valeu, marque e ganhe **1 Carta de Sina** (conta no máximo de 2 por sessão).",
      "passos": [
        "**Passo 1:** Voltar ao lugar que você perdeu.",
        "**Passo 2:** Ensinar a sua tradição a alguém de fora.",
        "**Passo 3:** Defender um grupo que está sendo expulso da própria terra.",
        "**Passo 4:** Encontrar um sobrevivente e ouvir a história dele.",
        "**Passo 5:** Aceitar ajuda de alguém em quem você não confia.",
        "**Passo 6 (sempre o último):** Enfrentar o responsável e retomar o que foi perdido, ou encerrar essa história de vez."
      ],
      "redencao": "**Redenção:** ao marcar o passo 6, ganhe +1 Habilidade, +2 Círculos de Vida e passe a puxar 1 carta a mais na iniciativa, ficando com a melhor. Depois, se a história pedir, comece uma Trilha nova com o Juiz."
    }
  },
  "enganador": {
    "origens": [
      {
        "id": "vigarista-de-poquer",
        "nome": "Vigarista de pôquer",
        "texto": "Você vive de salão em salão, de barco a vapor em barco a vapor, tirando dinheiro de quem acha que sabe jogar.\nQuando você **joga cartas a dinheiro**, role +Roubo com Vantagem. Nos Duelos, uma vez por duelo, você pode trocar uma carta da mão por outra do baralho sem que ninguém perceba (se o rival for PJ, ele pode gastar 1 Esperança para perceber).",
        "habilidade": null,
        "pergunta": false
      },
      {
        "id": "charlatao-de-tonicos",
        "nome": "Charlatão de tônicos",
        "texto": "Você chega à cidade numa carroça colorida, vende elixires milagrosos e some antes que alguém perceba que é só água com pinga.\nComece com uma carroça de vendas (30 espaços) e ◯◯◯ tônicos \"milagrosos\". Quando você **faz um espetáculo para a multidão**, role +Negócios: com 10+, todos param para ver e você escolhe 2; com 7-9, escolha 1: ganhar $2d6; descobrir um boato; distrair todo mundo do que acontece atrás deles.",
        "habilidade": null,
        "pergunta": false
      },
      {
        "id": "batedor-de-carteira-da-cidade-grande",
        "nome": "Batedor de carteira da cidade grande",
        "texto": "Você cresceu nas ruas de Nova York, Chicago ou São Francisco, aprendendo com gangues de crianças a afanar e a correr.\nComece com a Habilidade **Fuga pelos Fundos**. Em cidades grandes, você sempre sabe onde fica o submundo e quem manda nele.",
        "habilidade": "fuga-pelos-fundos",
        "pergunta": false
      }
    ],
    "instintos": [
      {
        "nome": "Ganância",
        "texto": "pegar mais do que é seu."
      },
      {
        "nome": "Diversão",
        "texto": "fazer pelo prazer da trapaça."
      },
      {
        "nome": "Sobrevivência",
        "texto": "sair vivo, e de preferência rico."
      },
      {
        "nome": "Vaidade",
        "texto": "ser admirado, ser lembrado, ser o mais esperto."
      },
      {
        "nome": "Lealdade",
        "texto": "enganar o mundo inteiro, menos os seus."
      }
    ],
    "instintoLivre": true,
    "aparencia": [
      [
        "jovem e bonito",
        "comum, ninguém lembra",
        "velho e simpático"
      ],
      [
        "sorriso de vendedor",
        "olhar de cachorro molhado",
        "piscadela fácil"
      ],
      [
        "bigode encerado",
        "dente de ouro",
        "mãos finas e rápidas"
      ],
      [
        "terno xadrez chamativo",
        "roupas sempre emprestadas",
        "vestido ou terno elegante demais para o lugar"
      ]
    ],
    "possesQtd": 2,
    "posses": [
      {
        "nome": "Baralho marcado e dados viciados",
        "texto": "Vantagem em qualquer jogo de azar em que você possa usá-los sem ser revistado."
      },
      {
        "nome": "Kit de disfarce",
        "texto": "perucas, bigodes, maquiagem, ◇ três mudas de roupa. Mudar de aparência leva minutos, não horas."
      },
      {
        "nome": "Gazuas e ferramentas de arrombador",
        "texto": "você abre fechaduras comuns sem rolar quando ninguém está olhando."
      },
      {
        "nome": "Derringer na manga",
        "texto": "uma ◇ garrucha de mola (perto, 2 Vida, 1 bala) que pula para a sua mão. Ninguém a encontra numa revista comum."
      },
      {
        "nome": "Documentos falsos",
        "texto": "escritura de terras, carta de recomendação de um senador, ◯◯ distintivos de Pinkerton."
      },
      {
        "nome": "Roupas finas e um relógio de ouro",
        "texto": "você entra em qualquer lugar de gente rica sem que ninguém pergunte quem você é."
      }
    ],
    "trilha": {
      "tema": "Dívida",
      "frase": "Meu golpe em ______________ arruinou ______________, e ______________ está atrás de mim.",
      "regra": "Os passos 1 a 5 podem vir em qualquer ordem. Quando você der um passo, a mesa combina na hora se ele valeu; se valeu, marque e ganhe **1 Carta de Sina** (conta no máximo de 2 por sessão).",
      "passos": [
        "**Passo 1:** Ser reconhecido por alguém do passado e não fugir.",
        "**Passo 2:** Devolver algo que você roubou.",
        "**Passo 3:** Dizer a verdade quando mentir seria mais fácil.",
        "**Passo 4:** Ajudar a vítima a se reerguer, em segredo.",
        "**Passo 5:** Arriscar o pescoço para tirar um amigo de um golpe.",
        "**Passo 6 (sempre o último):** Encarar quem te persegue com o seu nome verdadeiro e pagar a dívida."
      ],
      "redencao": "**Redenção:** ao marcar o passo 6, ganhe +1 Habilidade, +2 Círculos de Vida e passe a puxar 1 carta a mais na iniciativa, ficando com a melhor. Depois, se a história pedir, comece uma Trilha nova com o Juiz."
    }
  },
  "estudioso": {
    "origens": [
      {
        "id": "engenheiro-da-ferrovia",
        "nome": "Engenheiro da ferrovia",
        "texto": "Você projetou pontes, calculou rampas e consertou locomotivas no meio do deserto. Os operários respeitam você; os barões, nem tanto.\nQuando você usa **Mente Brilhante** numa máquina a vapor, ponte, trilho ou telégrafo, com 7-9 faça 2 perguntas em vez de 1. Você sabe conduzir uma locomotiva sem rolar.",
        "habilidade": null,
        "pergunta": false
      },
      {
        "id": "alquimista-fugido",
        "nome": "Alquimista fugido",
        "texto": "Você foi expulso (ou fugiu) de uma faculdade, de um laboratório ou de uma fábrica de explosivos. Deixou para trás uma dívida, um escândalo ou um incêndio.\nSua Bolsa de Truques tem +1 uso. Comece com a Habilidade **Especialista em Explosivos**. Quem está atrás de você? __________",
        "habilidade": "especialista-em-explosivos",
        "pergunta": true
      },
      {
        "id": "cartografo-e-agrimensor",
        "nome": "Cartógrafo e agrimensor",
        "texto": "Você mediu terras para o governo ou para a ferrovia e conhece cada vale, rio e atalho da região, inclusive os que não estão nos mapas oficiais.\nQuando você faz um **Teste de Atenção** para ler o terreno ou planejar uma rota, role +Intelecto em vez de +Atenção. Você nunca se perde numa região que já mapeou.",
        "habilidade": null,
        "pergunta": false
      }
    ],
    "instintos": [
      {
        "nome": "Curiosidade",
        "texto": "descobrir como as coisas funcionam, nem que precise desmontá-las."
      },
      {
        "nome": "Progresso",
        "texto": "trazer o futuro para o Oeste, custe o que custar."
      },
      {
        "nome": "Orgulho",
        "texto": "provar que você é a mente mais brilhante da sala."
      },
      {
        "nome": "Cautela",
        "texto": "medir duas vezes, cortar uma."
      },
      {
        "nome": "Dever",
        "texto": "usar o conhecimento para proteger quem não tem."
      }
    ],
    "instintoLivre": true,
    "aparencia": [
      [
        "jovem e magro",
        "de meia-idade e barrigudo",
        "velho e encurvado"
      ],
      [
        "óculos redondos",
        "monóculo",
        "olhos vermelhos de não dormir"
      ],
      [
        "dedos queimados de química",
        "mãos sujas de graxa",
        "unhas impecáveis"
      ],
      [
        "colete cheio de bolsos",
        "terno de cidade grande",
        "macacão de oficina"
      ]
    ],
    "possesQtd": 2,
    "posses": [
      {
        "nome": "Maleta de médico",
        "texto": "bisturis, láudano, éter, bandagens. Você tem Vantagem nos Testes de Medicina."
      },
      {
        "nome": "Caixa de ferramentas de mecânico",
        "texto": "chaves, macacos, ◇ maçarico. Consertar algo de metal não exige rolagem fora de pressão."
      },
      {
        "nome": "Estojo de química",
        "texto": "frascos, balança, ácidos, ◯◯ doses de um sonífero ou veneno à sua escolha."
      },
      {
        "nome": "Livros e mapas",
        "texto": "atlas, almanaques, tabelas de horário dos trens. +1 nos Testes de Tradição e Intelecto sobre conhecimento quando tem tempo para consultá-los."
      },
      {
        "nome": "Telégrafo portátil e fio de cobre",
        "texto": "com ele, você pode grampear uma linha de telégrafo e ler (ou enviar) mensagens."
      },
      {
        "nome": "Instrumentos de precisão",
        "texto": "luneta, barômetro, bússola, ◇ teodolito. Você sabe dizer distâncias, altitudes e se vai chover."
      }
    ],
    "trilha": {
      "tema": "Culpa",
      "frase": "Minha ______________ (invenção ou descoberta) foi usada para ______________ ______________.",
      "regra": "Os passos 1 a 5 podem vir em qualquer ordem. Quando você der um passo, a mesa combina na hora se ele valeu; se valeu, marque e ganhe **1 Carta de Sina** (conta no máximo de 2 por sessão).",
      "passos": [
        "**Passo 1:** Descobrir quem está usando o seu trabalho.",
        "**Passo 2:** Ajudar alguém com o seu conhecimento, de graça.",
        "**Passo 3:** Destruir anotações ou um protótipo que poderiam causar mais dano.",
        "**Passo 4:** Contar a verdade a uma das vítimas.",
        "**Passo 5:** Recusar dinheiro ou fama de um financiador ou barão da ferrovia.",
        "**Passo 6 (sempre o último):** Impedir de vez o uso do seu trabalho."
      ],
      "redencao": "**Redenção:** ao marcar o passo 6, ganhe +1 Habilidade, +2 Círculos de Vida e passe a puxar 1 carta a mais na iniciativa, ficando com a melhor. Depois, se a história pedir, comece uma Trilha nova com o Juiz."
    }
  }
};
