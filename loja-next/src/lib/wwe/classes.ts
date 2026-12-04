/*
 * As cinco classes da campanha, transcritas do livro de regras do projeto WWE
 * (livro_de_regras_velho_oeste.md, seção 3). **Negrito** segue a marcação do livro.
 */

export type Movimento = { id: string; nome: string; texto: string; exige?: string };

export type Classe = {
  id: string;
  nome: string;
  descricao: string;
  principal: string;
  iniciais: Movimento[];
  evolucao: Movimento[];
  avancados: Movimento[];
};

export const CLASSES: Classe[] = [
  {
    id: 'chefe',
    nome: 'O Chefe',
    descricao: 'Você é a voz da autoridade. Onde há desordem nas estradas de ferro ou nas cidades poeirentas, você traz a disciplina. Você comanda, e os outros seguem.',
    principal: 'Coragem e Intelecto',
    iniciais: [
      {
        id: 'a-gangue',
        nome: 'A Gangue',
        texto: 'Você tem um bando de valentes, cerca de cinco operários, delegados ou capangas. Você pode dar ordens a eles. Eles funcionam mecanicamente como um grupo de apoio, podendo absorver danos menores em seu lugar.',
      },
      {
        id: 'logistica-estrategica',
        nome: 'Logística Estratégica',
        texto: 'Quando você precisar **Convocar Forças** no assentamento, ou quando requisitar recursos e armamentos, role **+Intelecto** com Vantagem.',
      },
    ],
    evolucao: [
      {
        id: 'estentoreo',
        nome: 'Estentóreo',
        texto: 'Quando você ergue a voz, ela vai longe e atravessa o estrondo dos tiros e dos trens. Ao entrar em batalha, receba **2 Pontos de Comando**. Gaste 1 Comando para gritar uma ordem; se os aliados seguirem, eles rolam com Vantagem.',
      },
      {
        id: 'tirar-a-medida',
        nome: 'Tirar a Medida',
        texto: 'Quando você avalia alguém, faça ao jogador ou ao Mestre uma pergunta: "Posso confiar nela?", "O que ela pretende fazer?" ou "Qual a sua fraqueza?". A resposta deve ser verdadeira.',
      },
      {
        id: 'nos-poucos-e-bons',
        nome: 'Nós, Poucos e Bons',
        texto: 'Antes de enfrentar um perigo terrível, se você fizer um discurso inspirador, role **+Coragem**. Com 10+, todos os aliados recebem **2 de Inspiração** (para ignorar dano ou ganhar vantagem). Com 7-9, recebem 1. Com 6-, eles ficam com dúvidas e desvantagem.',
      },
      {
        id: 'lider-da-linha-de-frente',
        nome: 'Líder da Linha de Frente',
        texto: 'Quando você ataca junto com seu bando, role **+Coragem**. O inimigo ataca o seu bando ao invés de você, e você ganha **Vantagem** na rolagem de dano.',
      },
      {
        id: 'fala-mansa',
        nome: 'Fala Mansa',
        texto: 'Quando você oferece paz mas seu inimigo recusa, você ganha Vantagem permanente contra ele até o fim do combate.',
      },
      {
        id: 'permissao-para-morrer-senhor',
        nome: 'Permissão Para Morrer, Senhor',
        texto: 'Quando um dos capangas da sua Gangue morreria, você exige que ele aguente firme. Ele sai da cena ferido gravemente, mas sobrevive.',
      },
    ],
    avancados: [
      {
        id: 'fogo-concentrado',
        nome: 'Fogo Concentrado',
        texto: 'Você gasta 1 Ponto de Comando para focar o ataque de todos em um inimigo. A rolagem de dano dos seus aliados recebe o bônus máximo automático.',
        exige: 'estentoreo',
      },
      {
        id: 'paz-pela-forca',
        nome: 'Paz Pela Força',
        texto: 'O respeito que você impõe é quase uma aura. Inimigos que sintam medo reconhecem você como uma ameaça letal e não atacarão a menos que você ataque primeiro.',
        exige: 'fala-mansa',
      },
    ],
  },
  {
    id: 'pistoleiro',
    nome: 'O Pistoleiro',
    descricao: 'O clássico matador do Velho Oeste. Sua arma é a extensão do seu braço, e você não hesita quando as coisas esquentam.',
    principal: 'Velocidade e Violência',
    iniciais: [
      {
        id: 'tudo-no-pulso',
        nome: 'Tudo no Pulso',
        texto: 'Você tem domínio total sobre os revólveres. Sempre que precisar **Atirar** contra um alvo desprevenido ou sacar a arma antes do inimigo, não role a iniciativa, você age primeiro e recebe Vantagem no ataque.',
      },
      {
        id: 'casca-grossa',
        nome: 'Casca-Grossa',
        texto: 'Você está acostumado a tomar porrada e tiro de raspão. Role **+Físico** ao receber dano letal. Com 10+, você ignora a penalidade; com 7-9 você sofre apenas um arranhão e perde Círculos de Dor ao invés de Vida.',
      },
    ],
    evolucao: [
      {
        id: 'olho-morto',
        nome: 'Olho Morto',
        texto: 'Quando você gasta seu turno para mirar, sua próxima rolagem ignora completamente coberturas, paredes de madeira e armaduras inimigas.',
      },
      {
        id: 'vinganca-pura',
        nome: 'Vingança Pura',
        texto: 'Quando você ataca um inimigo que acabou de ferir você ou um de seus aliados, seu dano é rolado duas vezes (fique com o maior).',
      },
      {
        id: 'frio-como-pedra',
        nome: 'Frio como Pedra',
        texto: 'Ao desafiar um perigo terrível sob fogo inimigo e mantendo a calma, trate falhas (6-) como sucessos parciais (7-9).',
      },
      {
        id: 'duelo-de-olhares',
        nome: 'Duelo de Olhares',
        texto: 'No início de um combate, escolha um inimigo. Ele hesitará, recuará ou procurará cobertura antes de tentar atacar você.',
      },
      {
        id: 'extase-de-batalha',
        nome: 'Êxtase de Batalha',
        texto: 'Quando você se perde no tiroteio, ignora os efeitos e dores das debilidades, contudo não recuará até que não sobrem inimigos de pé.',
      },
    ],
    avancados: [
      {
        id: 'danca-da-morte',
        nome: 'Dança da Morte',
        texto: 'Com duas armas em mãos, você pode disparar contra três inimigos em uma mesma Ação de Combate.',
      },
      {
        id: 'matador-de-lendas',
        nome: 'Matador de Lendas',
        texto: 'Quando você golpeia ou atira no ponto cego de uma monstruosidade (ou máquina), cause o dobro de dano.',
      },
    ],
  },
  {
    id: 'estudioso',
    nome: 'O Estudioso',
    descricao: 'O cérebro do grupo. Pode ser um engenheiro da União Ferroviária ou um alquimista fugido, você domina a ciência, os mapas e as engenhocas.',
    principal: 'Intelecto e Atenção',
    iniciais: [
      {
        id: 'mente-brilhante-saber-as-coisas',
        nome: 'Mente Brilhante (Saber as Coisas)',
        texto: 'Sempre que investigar um mistério, tecnologia ou projeto mecânico (como o motor de um trem), você sabe exatamente como aquilo funciona, como sabotá-lo ou como consertá-lo.',
      },
      {
        id: 'bolsa-de-truques',
        nome: 'Bolsa de Truques',
        texto: 'Você carrega uma bolsa cheia de ferramentas e químicos (3 usos). Gaste 1 uso a qualquer momento para produzir um item mundano específico que resolve o problema imediato.',
      },
    ],
    evolucao: [
      {
        id: 'engenharia-de-combate',
        nome: 'Engenharia de Combate',
        texto: 'Você pode utilizar as sucatas, pregos e pólvoras ao redor para criar barricadas num piscar de olhos. Todos os aliados recebem **+1 de Defesa** naquele local.',
      },
      {
        id: 'especialista-em-explosivos',
        nome: 'Especialista em Explosivos',
        texto: 'Gaste um uso da Bolsa de Truques para montar uma dinamite ou bomba incendiária que causa dano em área massivo sem chance de defesa para inimigos menores.',
      },
      {
        id: 'estudo-rapido',
        nome: 'Estudo Rápido',
        texto: 'Você deduz falhas e fraquezas. Pergunte ao mestre "Qual o ponto fraco deste inimigo/mecanismo?".',
      },
      {
        id: 'conselho-sabio',
        nome: 'Conselho Sábio',
        texto: 'Quando você orientar as ações de um aliado, a rolagem dele ganha Vantagem automática.',
      },
      {
        id: 'poliglota-do-oeste',
        nome: 'Poliglota do Oeste',
        texto: 'Você fala e entende idiomas de tribos nativas, jargões criminosos e telégrafos.',
      },
    ],
    avancados: [
      {
        id: 'invencao-impossivel',
        nome: 'Invenção Impossível',
        texto: 'Usando tempo e sucata suficiente, você cria um aparato avançado (ex: um fuzil de choque, óculos de precisão ou um rádio transmissor), subvertendo a tecnologia da época.',
      },
      {
        id: 'segunda-intencao',
        nome: 'Segunda Intenção',
        texto: 'Quando você desarma ou investiga armadilhas com sucesso, você a converte para o seu lado, usando-a perfeitamente contra os inimigos em seguida.',
      },
    ],
  },
  {
    id: 'combatente',
    nome: 'O Combatente',
    descricao: 'Um nativo ou forasteiro que rejeita o avanço desenfreado das ferrovias, focado em instinto, rastreio e combate ancestral.',
    principal: 'Físico e Tradição (ou Suor)',
    iniciais: [
      {
        id: 'passos-sem-rastro',
        nome: 'Passos sem Rastro',
        texto: 'Quando você se move na natureza, montanhas ou acampamentos, você não faz som e não deixa pegadas. Passa ileso por armadilhas do solo.',
      },
      {
        id: 'companheiro-animal',
        nome: 'Companheiro Animal',
        texto: 'Você tem um companheiro (Lobo, Gavião ou Cão de Caça) extremamente leal. Ele possui atributos próprios e ataca os inimigos sob seus comandos ou fareja pistas.',
      },
    ],
    evolucao: [
      {
        id: 'armas-da-natureza',
        nome: 'Armas da Natureza',
        texto: 'Seus ataques usando machadinhas, facas ou arcos recebem **+1d6 de dano** pelo domínio de suas tradições de caça.',
      },
      {
        id: 'medicina-da-terra',
        nome: 'Medicina da Terra',
        texto: 'Durante o descanso, ao utilizar ervas, cataplasmas e fumaça de rituais, você recupera Círculos de Vida adicionais de seus aliados.',
      },
      {
        id: 'a-cacada',
        nome: 'A Caçada',
        texto: 'Se você seguir os rastros de alguém, você invariavelmente os alcançará. O Mestre não pode esconder o caminho de você.',
      },
      {
        id: 'o-proprio-predador',
        nome: 'O Próprio Predador',
        texto: 'Você tem Vantagem para intimidar, usando aterrorizar e força bruta em vez de persuasão.',
      },
      {
        id: 'resistencia-ancestral',
        nome: 'Resistência Ancestral',
        texto: 'Reduza todo o dano letal recebido de armas de fogo pela metade (arredondado para baixo) ao lutar em locais abertos e naturais.',
      },
    ],
    avancados: [
      {
        id: 'besta-lendaria',
        nome: 'Besta Lendária',
        texto: 'Seu companheiro animal torna-se um Alfa destemido, ganhando resistência absurda e desmembrando qualquer inimigo humano comum em um turno.',
      },
      {
        id: 'chamado-dos-espiritos',
        nome: 'Chamado dos Espíritos',
        texto: 'Você clama à natureza. Uma tempestade de areia, uma matilha de coiotes ou uma densa névoa surge instantaneamente para garantir vantagem completa ao seu bando.',
      },
    ],
  },
  {
    id: 'enganador',
    nome: 'O Enganador',
    descricao: 'Charme, charlatanismo, pôquer e roubo. Você é o motivo pelo qual ninguém confia em forasteiros nas cidades, e sempre tem uma carta (ou adaga) na manga.',
    principal: 'Velocidade e Negócios',
    iniciais: [
      {
        id: 'lingua-de-prata',
        nome: 'Língua de Prata',
        texto: 'Quando você utiliza de mentiras, chantagens ou sedução, recebe Vantagem absoluta. Você pode gastar um Ponto de Esperança para convencer um inimigo a atirar na direção errada, acreditar em um falso documento ou mudar de lado momentaneamente.',
      },
      {
        id: 'dedos-leves',
        nome: 'Dedos Leves',
        texto: 'Suas mãos são mais rápidas que a visão. Ninguém percebe você roubando algo ou plantando um objeto nos bolsos alheios.',
      },
    ],
    evolucao: [
      {
        id: 'o-prodigo-retornou',
        nome: 'O Pródigo Retornou',
        texto: 'Ao chegar em qualquer cidade, role **+Negócios**. Se passar, você conhece um NPC ali ("um velho parceiro de crime"). Ele fornecerá itens e abrigo, mas pode cobrar favores absurdos em troca.',
      },
      {
        id: 'um-rosto-na-multidao',
        nome: 'Um Rosto na Multidão',
        texto: 'Vista o casaco e o chapéu de alguém e você se passará perfeitamente por essa pessoa para guardas ou multidões (não funciona com contatos íntimos).',
      },
      {
        id: 'ataque-sacana',
        nome: 'Ataque Sacana',
        texto: 'Se você desferir um golpe fatal nas costas, pelas sombras, ou durante um aperto de mão falso, você causa dano letal automático sem chance de defesa.',
      },
      {
        id: 'verdade-ou-consequencia',
        nome: 'Verdade ou Consequência',
        texto: 'Se olhar nos olhos de alguém enquanto conversam, você sabe exatamente se a pessoa mentiu ou o que ela está tentando esconder de você.',
      },
      {
        id: 'coldre-de-sabao',
        nome: 'Coldre de Sabão',
        texto: 'No início da Iniciativa de um Combate, você sempre tem o direito de puxar duas cartas extras e escolher a melhor posição para o seu grupo agir.',
      },
    ],
    avancados: [
      {
        id: 'a-grande-farsa',
        nome: 'A Grande Farsa',
        texto: 'Assuma a vida de um ricaço, prefeito ou barão ferroviário e todos acreditarão que você é o verdadeiro, ignorando inconsistências óbvias.',
      },
      {
        id: 'sorte-do-diabo',
        nome: 'Sorte do Diabo',
        texto: 'Uma vez por sessão, se algo fosse resultar em sua morte definitiva, prisão perpétua ou desastre absoluto, você descobre uma saída milagrosa de última hora (o tiro pega em uma moeda no bolso, a corda da forca arrebenta).',
      },
    ],
  },
];

export const classePorId = (id: string | null | undefined) => CLASSES.find((c) => c.id === id) ?? null;
