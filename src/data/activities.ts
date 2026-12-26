export type ComponentKey = "eq" | "gl" | "fi" | "es" | "te" | "co" | "la";

export type ThematicUnit =
  | "Brincadeiras e jogos"
  | "Ginásticas"
  | "Danças"
  | "Esportes";

export interface Activity {
  id: number;
  t: string; // título
  c: ComponentKey; // componente motor
  u: ThematicUnit; // unidade temática BNCC
  a: number[]; // anos escolares [1, 2, 3]
  tm: number; // tempo em minutos
  m: string; // materiais
  o: string; // objetivo
  p: string[]; // passo a passo
  v: string; // variações
  l: string; // para conversar depois
  k?: string[]; // critérios de observação (quando atividade própria)
  mine?: boolean;
}

export interface MotorComponentMeta {
  key: ComponentKey;
  label: string;
  shortLabel: string;
  lightColor: string;
  darkColor: string;
  description: string;
}

export const MOTOR_COMPONENTS: Record<ComponentKey, MotorComponentMeta> = {
  eq: {
    key: "eq",
    label: "Equilíbrio",
    shortLabel: "Equilíbrio",
    lightColor: "#1D5E96",
    darkColor: "#6CB2F0",
    description: "Sustentação postural estática e dinâmica em diferentes bases.",
  },
  gl: {
    key: "gl",
    label: "Motricidade global",
    shortLabel: "Global",
    lightColor: "#A93E10",
    darkColor: "#F28B60",
    description: "Coordenação ampla de grandes grupos musculares e deslocamentos.",
  },
  fi: {
    key: "fi",
    label: "Motricidade fina",
    shortLabel: "Fina",
    lightColor: "#5E38AD",
    darkColor: "#B396F5",
    description: "Precisão manual, coordenação óculo-manual e preensão.",
  },
  es: {
    key: "es",
    label: "Organização espacial",
    shortLabel: "Espacial",
    lightColor: "#0E6B53",
    darkColor: "#52CCA7",
    description: "Noção de direção, posição relativa, distância e limites.",
  },
  te: {
    key: "te",
    label: "Organização temporal",
    shortLabel: "Temporal",
    lightColor: "#805700",
    darkColor: "#E8BA46",
    description: "Ritmo, duração, sequência sonora e sincronização de movimento.",
  },
  co: {
    key: "co",
    label: "Esquema corporal",
    shortLabel: "Corporal",
    lightColor: "#9E2057",
    darkColor: "#F07FAF",
    description: "Reconhecimento, nomeação e controle consciente das partes do corpo.",
  },
  la: {
    key: "la",
    label: "Lateralidade",
    shortLabel: "Lateralidade",
    lightColor: "#39526E",
    darkColor: "#8FB0D4",
    description: "Diferenciação e uso funcional dos lados direito e esquerdo.",
  },
};

export const COMPONENT_LIST = Object.values(MOTOR_COMPONENTS);

export const THEMATIC_UNITS: ThematicUnit[] = [
  "Brincadeiras e jogos",
  "Ginásticas",
  "Danças",
  "Esportes",
];

export const YEAR_OPTIONS: { label: string; years: number[] }[] = [
  { label: "1º ao 3º ano", years: [1, 2, 3] },
  { label: "1º ano", years: [1] },
  { label: "2º ano", years: [2] },
  { label: "3º ano", years: [3] },
  { label: "1º e 2º anos", years: [1, 2] },
  { label: "2º e 3º anos", years: [2, 3] },
];

export const LEVEL_META = {
  1: {
    value: 1 as const,
    label: "Precisa de ajuda",
    short: "Ajuda",
    symbol: "▲",
    colorVar: "var(--lv-1)",
    bgVar: "var(--lv-1-bg)",
    suggestion:
      "Repetir com adaptação: grupos menores, distância ou altura reduzida e demonstração antes.",
  },
  2: {
    value: 2 as const,
    label: "Faz com apoio",
    short: "Apoio",
    symbol: "●",
    colorVar: "var(--lv-2)",
    bgVar: "var(--lv-2-bg)",
    suggestion: "Repetir na próxima aula, com mais tempo de prática.",
  },
  3: {
    value: 3 as const,
    label: "Faz com autonomia",
    short: "Autonomia",
    symbol: "■",
    colorVar: "var(--lv-3)",
    bgVar: "var(--lv-3-bg)",
    suggestion:
      "Avançar: tente uma variação mais difícil desta ficha ou outra atividade do mesmo componente.",
  },
};

export const BASE_ACTIVITIES: Activity[] = [
  {
    "id": 1,
    "t": "Ponte de fita",
    "c": "eq",
    "u": "Ginásticas",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Fita crepe ou giz (2 metros por grupo) e saquinhos de areia.",
    "o": "Caminhar sobre uma linha reta mantendo o equilíbrio e o controle do corpo.",
    "p": [
      "Cole uma linha reta de 2 metros no chão para cada grupo.",
      "A criança atravessa a “ponte” pondo o calcanhar de um pé rente à ponta do outro.",
      "Quem cruza sem sair da linha vai para o fim da fila.",
      "Ao final, aumente o desafio: braços abertos e depois um saquinho de areia na mão."
    ],
    "v": "Linha curva ou em zigue-zague; atravessar de costas com a ajuda de um colega.",
    "l": "Pedir que contem como fizeram para não sair da linha."
  },
  {
    "id": 2,
    "t": "Estátua de um pé só",
    "c": "eq",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 10,
    "m": "Apito ou palmas; sem outro material.",
    "o": "Sustentar o equilíbrio em um pé por alguns segundos.",
    "p": [
      "A turma caminha livremente pela quadra.",
      "Ao sinal, todos viram estátua em um pé só, com a outra perna dobrada.",
      "Conte até dez em voz alta.",
      "Na rodada seguinte, troquem a perna de apoio."
    ],
    "v": "Fechar os olhos por alguns segundos; estátuas de animais, como flamingo e garça.",
    "l": "Cada criança dá um nome à sua estátua e conta para um colega."
  },
  {
    "id": 3,
    "t": "Pulo no rio",
    "c": "gl",
    "u": "Ginásticas",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Duas cordas ou fitas e cones.",
    "o": "Saltar em um pé só, deslocando-se com controle.",
    "p": [
      "Marque um “rio” com duas cordas paralelas, num corredor de 5 metros.",
      "A criança salta de um pé só pelo corredor sem pisar nas cordas.",
      "No retorno, usa a outra perna.",
      "Cada grupo faz duas passagens e revezam."
    ],
    "v": "Rio mais estreito ou mais largo; saltos com os dois pés juntos, como o sapo.",
    "l": "Conversar sobre qual perna foi mais fácil e como perceberam isso."
  },
  {
    "id": 4,
    "t": "Chuva de bolinhas",
    "c": "fi",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Papel de seda ou jornal em quadrados de 5 cm; caixas ou bambolês.",
    "o": "Manipular o papel com uma só mão e fazer pontaria.",
    "p": [
      "Cada criança recebe cinco quadrados de papel.",
      "Com uma mão só, palma para baixo, amassa o papel até formar uma bolinha firme.",
      "Repete com a outra mão.",
      "Lança as bolinhas no bambolê ou na caixa, a dois passos de distância."
    ],
    "v": "Usar a mão não dominante; aumentar a distância do alvo.",
    "l": "Cada criança conta quantas bolinhas acertou, falando, desenhando ou escrevendo."
  },
  {
    "id": 5,
    "t": "Pinça maluca",
    "c": "fi",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Pregadores de roupa ou pinças de cozinha, tampinhas, caixas coloridas.",
    "o": "Exercitar a preensão e o controle dos dedos em tarefas de transporte.",
    "p": [
      "Espalhe tampinhas e objetos pequenos pelo chão.",
      "Com a pinça ou o pregador, a criança pega um objeto por vez e leva à caixa da sua cor.",
      "Ao sinal, todos param e contam quantos transportaram.",
      "Troquem os papéis na rodada seguinte."
    ],
    "v": "Usar a mão não dominante; pregadores mais duros.",
    "l": "Classificar os objetos por cor ou tamanho e explicar o critério escolhido."
  },
  {
    "id": 6,
    "t": "Mapa do tesouro",
    "c": "es",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 20,
    "m": "Cones, arcos, bola ou saquinho como tesouro.",
    "o": "Orientar-se no espaço usando termos de posição.",
    "p": [
      "Monte um percurso com arcos e cones.",
      "Dê comandos: “entre os cones”, “em cima do arco”, “atrás do cone azul”, “ao lado da bola”.",
      "Quem cumpre o trajeto encontra o tesouro.",
      "Depois, em duplas, uma criança dá os comandos e a outra executa."
    ],
    "v": "Executor de olhos vendados, guiado pelo colega; mapas desenhados no papel.",
    "l": "Pedir que desenhem o caminho que fizeram."
  },
  {
    "id": 7,
    "t": "A quadra é uma folha",
    "c": "es",
    "u": "Brincadeiras e jogos",
    "a": [
      2,
      3
    ],
    "tm": 20,
    "m": "Fita crepe e cones.",
    "o": "Perceber margens, cantos, centro e alinhamento em um espaço delimitado.",
    "p": [
      "Marque no chão um grande retângulo, como uma folha de papel.",
      "Peça que se posicionem no canto superior esquerdo, no centro, na margem de baixo.",
      "Em fila, percorrem o retângulo da esquerda para a direita, linha por linha.",
      "Em duplas, um indica a posição e o outro se desloca até lá."
    ],
    "v": "Dividir em colunas; espalhar bolas coloridas em linha.",
    "l": "Mostrar uma folha real e comparar: onde ficam o canto, a margem e o meio?"
  },
  {
    "id": 8,
    "t": "Figuras no chão",
    "c": "es",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Cordas ou fitas; apito.",
    "o": "Organizar o grupo em formas e posições no espaço.",
    "p": [
      "Combine sinais: apito curto forma fila, apito longo forma círculo.",
      "A turma monta fila, coluna, círculo e dois grupos frente a frente.",
      "Peça que troquem de lugar sem desfazer a forma.",
      "Desafio final: formar uma figura usando uma corda."
    ],
    "v": "Formar letras simples (L, O, I) com o corpo ou com cordas.",
    "l": "Descrever em voz alta quem ficou na frente, atrás e ao lado."
  },
  {
    "id": 9,
    "t": "Palmas e passos",
    "c": "te",
    "u": "Danças",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Sem material; tambor ou pandeiro, se houver.",
    "o": "Reproduzir sequências de sons curtos e longos com o corpo.",
    "p": [
      "O professor bate uma sequência de palmas: curto, curto, longo.",
      "A turma repete com palmas e depois com passos no lugar.",
      "Aumente a sequência aos poucos.",
      "Em grupos, as crianças inventam e apresentam a sua."
    ],
    "v": "Combinar palmas, estalos e batidas nos joelhos.",
    "l": "Registrar a sequência com traços curtos e longos, no caderno ou no chão com giz."
  },
  {
    "id": 10,
    "t": "Espelho do corpo",
    "c": "co",
    "u": "Danças",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Música calma.",
    "o": "Reconhecer partes do corpo e imitar movimentos.",
    "p": [
      "Em duplas, um é o líder e o outro, o espelho.",
      "O líder faz movimentos lentos: tocar a cabeça, os ombros, o joelho.",
      "O espelho imita no mesmo ritmo; depois trocam os papéis.",
      "Ao final, o líder nomeia a parte do corpo antes de movê-la."
    ],
    "v": "Movimentos mais rápidos ao som de música; grupos de quatro.",
    "l": "Cada criança conta qual parte do corpo foi mais difícil de imitar."
  },
  {
    "id": 11,
    "t": "Corrida dos lados",
    "c": "la",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Cones de duas cores e arcos.",
    "o": "Distinguir direita e esquerda em si mesmo e no deslocamento.",
    "p": [
      "Marque dois cones, um de cada lado da linha de saída.",
      "Ao comando “direita”, a criança contorna o cone da direita e volta; “esquerda”, o outro.",
      "Depois, comandos com o corpo: “mão esquerda no cone”, “pé direito no arco”.",
      "Em duplas, um dá os comandos."
    ],
    "v": "Fita colorida no punho direito; sequências de dois comandos.",
    "l": "Pedir que expliquem como sabem qual é a direita."
  },
  {
    "id": 12,
    "t": "Alvo de precisão",
    "c": "gl",
    "u": "Esportes",
    "a": [
      1,
      2,
      3
    ],
    "tm": 20,
    "m": "Saquinhos de areia, bambolês e cones.",
    "o": "Lançar com precisão, ajustando força e direção.",
    "p": [
      "Coloque bambolês a distâncias diferentes, cada um com um valor.",
      "Cada criança lança três saquinhos a partir de uma linha marcada.",
      "Antes de lançar, ela escolhe o alvo e depois conta quantos acertou.",
      "Revezem com a mão não dominante."
    ],
    "v": "Alvos em altura; lançar por baixo e por cima.",
    "l": "Somar os pontos do grupo em voz alta e anotar no quadro."
  },
  {
    "id": 13,
    "t": "Amarelinha",
    "c": "eq",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Giz ou fita crepe e uma pedrinha ou tampinha.",
    "o": "Saltar em um pé só e manter o equilíbrio ao pousar e ao se abaixar.",
    "p": [
      "Desenhe uma amarelinha no chão, com casas de 30 cm, numeradas de 1 a 8.",
      "A criança joga a pedrinha na casa 1 e salta em um pé só pelas casas, com os dois pés nas casas duplas, sem pisar na casa da pedrinha.",
      "No retorno, pega a pedrinha sem perder o equilíbrio e sem pisar na linha.",
      "Se pisar na linha, passa a vez; a rodada seguinte começa na casa 2."
    ],
    "v": "Trocar o pé de apoio; casas mais distantes; amarelinha em caracol.",
    "l": "Contar em voz alta as casas ao saltar e dizer até onde cada um chegou."
  },
  {
    "id": 14,
    "t": "Bolinha na colher",
    "c": "eq",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Colheres, bolinhas de papel amassado ou de gude, cones.",
    "o": "Manter o controle do corpo e do equilíbrio ao caminhar com um objeto.",
    "p": [
      "Cada criança segura a colher com uma mão e põe a bolinha em cima.",
      "Caminha até o cone e volta sem deixar a bolinha cair.",
      "Se cair, recoloca e continua de onde parou.",
      "Repete com a outra mão."
    ],
    "v": "Percurso com curvas; andar mais depressa; usar a mão não dominante.",
    "l": "Perguntar o que ajudou a bolinha a não cair."
  },
  {
    "id": 15,
    "t": "Pernas de lata",
    "c": "eq",
    "u": "Brincadeiras e jogos",
    "a": [
      2,
      3
    ],
    "tm": 20,
    "m": "Latas grandes vazias com furos nas laterais e barbante; piso plano e professor por perto.",
    "o": "Equilibrar-se em apoios instáveis ao caminhar.",
    "p": [
      "O professor prepara as latas com barbante passado nos furos, formando uma alça.",
      "A criança sobe nas latas, segura os barbantes e caminha em linha reta por 4 metros.",
      "Os colegas da fila observam e contam os passos.",
      "Revezem as latas e aumentem a distância aos poucos."
    ],
    "v": "Caminhar em curva; passar entre dois cones.",
    "l": "Cada criança conta quantos passos deu e se olhou para a frente ou para os pés."
  },
  {
    "id": 16,
    "t": "Pular corda",
    "c": "gl",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 20,
    "m": "Cordas de pular (uma por criança) ou uma corda longa.",
    "o": "Coordenar saltos e braços em ritmo contínuo.",
    "p": [
      "Comece com a corda parada no chão: a criança salta para a frente e para trás sobre ela.",
      "Com a corda balançando devagar, salta uma vez quando ela passar.",
      "Depois tenta saltos seguidos, contando em voz alta.",
      "Na corda longa, dois batem e os outros entram, saltam e saem."
    ],
    "v": "Saltar em um pé; correr por baixo da corda; cantar parlendas durante os saltos.",
    "l": "Anotar no quadro quantos saltos cada grupo fez em sequência."
  },
  {
    "id": 17,
    "t": "Pega-pega",
    "c": "gl",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Cones para marcar a área; coletes ou fitas, se quiser.",
    "o": "Correr, desviar e parar com controle do corpo.",
    "p": [
      "Marque a área de jogo com cones.",
      "Um aluno é o pegador; os outros fogem sem sair da área.",
      "Quem é pego passa a ajudar o pegador, formando uma corrente de mãos dadas.",
      "O jogo termina quando todos forem pegos; o último vira o novo pegador."
    ],
    "v": "Pega-pega com esconderijo (agachado ou em um pé); troca de pegador a cada minuto.",
    "l": "Combinar as regras antes e revê-las depois: o que ajudou a ninguém se machucar?"
  },
  {
    "id": 18,
    "t": "Amarelinha africana",
    "c": "gl",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 20,
    "m": "Giz ou fita crepe; música de ritmo marcado, se houver.",
    "o": "Saltar de forma ritmada em sequências, mudando a posição dos pés.",
    "p": [
      "Desenhe no chão uma grade de quadrados, por exemplo 2 colunas por 6 linhas.",
      "A criança salta pela grade seguindo uma sequência combinada: pés abertos nas colunas, pés juntos no centro, e assim por diante.",
      "O professor marca o ritmo com palmas ou música.",
      "Os grupos criam suas sequências e as mostram uns aos outros."
    ],
    "v": "Grade maior ou menor; sequências mais longas; saltar em dupla, de mãos dadas.",
    "l": "Cada grupo explica a sua sequência e outro grupo tenta executá-la."
  },
  {
    "id": 19,
    "t": "Cinco-marias",
    "c": "fi",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Cinco pedrinhas lisas ou saquinhos pequenos de areia por criança.",
    "o": "Pegar e lançar objetos pequenos com precisão dos dedos e da mão.",
    "p": [
      "Espalhe as cinco pedrinhas na mesa ou no chão.",
      "A criança joga uma para cima, pega outra e agarra a primeira antes que caia.",
      "Em seguida, pega de duas em duas, e assim até recolher todas.",
      "Em duplas, revezam e contam as tentativas."
    ],
    "v": "Usar a outra mão; bater palma antes de pegar.",
    "l": "Contar em voz alta as pedrinhas pegas em cada rodada."
  },
  {
    "id": 20,
    "t": "Bolinha de gude",
    "c": "fi",
    "u": "Brincadeiras e jogos",
    "a": [
      2,
      3
    ],
    "tm": 20,
    "m": "Bolinhas de gude ou tampinhas redondas; giz para marcar o triângulo e a linha de saída.",
    "o": "Usar o polegar e o indicador para direcionar um objeto pequeno.",
    "p": [
      "Desenhe um triângulo no chão e coloque nele cinco bolinhas.",
      "Da linha de saída, a criança lança a sua bolinha com o polegar e o indicador, tentando tirar as outras do triângulo.",
      "Cada bolinha que sai fica com ela; depois passa a vez.",
      "A rodada acaba quando o triângulo esvaziar."
    ],
    "v": "Distâncias maiores; alvo em uma caixa; usar a outra mão.",
    "l": "Conversar sobre as regras: o que é justo quando a bolinha para em cima da linha?"
  },
  {
    "id": 21,
    "t": "Colar de macarrão",
    "c": "fi",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 20,
    "m": "Macarrão tipo penne ou argola, barbante com a ponta enrijecida por fita adesiva.",
    "o": "Enfiar objetos pequenos coordenando a visão e as mãos.",
    "p": [
      "Prepare uma ponta firme no barbante com fita adesiva.",
      "A criança enfia os macarrões um a um, até formar um colar.",
      "Se quiser, segue um padrão de cores ou de quantidade.",
      "No fim, amarra as pontas e mostra ao grupo."
    ],
    "v": "Contas menores; padrão de cores; usar a mão não dominante.",
    "l": "Descrever o padrão que escolheu."
  },
  {
    "id": 22,
    "t": "Cabra-cega",
    "c": "es",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Venda de tecido (ou olhos fechados); cones para delimitar o espaço.",
    "o": "Orientar-se no espaço sem a visão, usando o som e referências do corpo.",
    "p": [
      "Delimite a área com cones e escolha uma criança para ficar de olhos vendados.",
      "Os colegas se espalham e ela caminha para encontrá-los, guiada pelos sons.",
      "Quem for tocado diz “aqui!” e vira a próxima cabra-cega.",
      "Reforce o cuidado com os limites da área."
    ],
    "v": "Um colega dá comandos de direção (“frente”, “esquerda”); área maior.",
    "l": "Perguntar como ela soube para onde ir."
  },
  {
    "id": 23,
    "t": "Jogo da velha humano",
    "c": "es",
    "u": "Brincadeiras e jogos",
    "a": [
      2,
      3
    ],
    "tm": 20,
    "m": "Giz ou fita para marcar nove quadrados; coletes de duas cores.",
    "o": "Ocupar posições em uma grade e planejar deslocamentos.",
    "p": [
      "Marque no chão uma grade de 3 por 3.",
      "Duas equipes de três crianças, com coletes de cores diferentes, se revezam ocupando uma casa por vez.",
      "Vence a equipe que alinhar os três em linha reta ou diagonal.",
      "Depois de cada rodada, o grupo explica onde se posicionou e por quê."
    ],
    "v": "Grade de 4 por 4; a equipe observadora indica a posição só com palavras.",
    "l": "Descrever o lugar de cada jogador: canto, centro, lado."
  },
  {
    "id": 24,
    "t": "Bola por cima e por baixo",
    "c": "es",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Uma bola por fila.",
    "o": "Perceber e usar noções de posição: por cima, por baixo, ao lado.",
    "p": [
      "Forme filas de 5 ou 6 crianças, uma atrás da outra.",
      "A primeira passa a bola por cima da cabeça até o fim da fila.",
      "A última passa de volta por entre as pernas.",
      "Na rodada seguinte, passem pelo lado direito e depois pelo esquerdo."
    ],
    "v": "Alternar por cima e por baixo a cada criança; fila mais longa.",
    "l": "Pedir que expliquem em palavras o caminho da bola."
  },
  {
    "id": 25,
    "t": "Dança das cadeiras",
    "c": "te",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Cadeiras (uma a menos que o número de crianças) e música.",
    "o": "Ajustar o movimento ao tempo da música: andar, parar, sentar.",
    "p": [
      "Forme um círculo de cadeiras, com os alunos ao redor.",
      "Toque a música; as crianças andam em volta.",
      "Quando a música parar, todos tentam sentar.",
      "Quem ficar sem cadeira vira ajudante e opera a música; retire uma cadeira a cada rodada."
    ],
    "v": "Andar em câmera lenta ou rápida conforme a música; versão cooperativa, em que todos cabem nas cadeiras restantes.",
    "l": "Perguntar como perceberam que a música ia parar."
  },
  {
    "id": 26,
    "t": "Batata quente",
    "c": "te",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 10,
    "m": "Uma bola pequena ou saquinho; música ou cantiga.",
    "o": "Passar o objeto no ritmo, coordenando o tempo do grupo.",
    "p": [
      "Em círculo, a bola passa de mão em mão ao som de uma cantiga ou de palmas.",
      "Quando a música parar, quem estiver com a bola faz um gesto, fala uma palavra ou dá um pulo.",
      "O jogo recomeça e a bola volta a circular.",
      "Aumente a velocidade da música aos poucos."
    ],
    "v": "Passar a bola de lado e por cima do ombro; mudar o ritmo dos passes.",
    "l": "Perguntar o que fizeram para passar mais rápido sem deixar a bola cair."
  },
  {
    "id": 27,
    "t": "Parlenda de palmas",
    "c": "te",
    "u": "Danças",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Sem material.",
    "o": "Coordenar batidas de palmas com o ritmo de uma parlenda.",
    "p": [
      "Escolha uma parlenda conhecida pela turma, como “Adoleta”, ou invente uma curta.",
      "Em duplas, de frente, batem palmas nas próprias mãos e nas do colega, seguindo as sílabas.",
      "Repetem devagar e depois mais depressa.",
      "Cada dupla cria um novo padrão de palmas e ensina outra dupla."
    ],
    "v": "Palmas nos joelhos e no peito; trio ou roda.",
    "l": "Contar quantas palmas deu em cada verso e registrar o padrão com traços."
  },
  {
    "id": 28,
    "t": "Boneco de lata",
    "c": "co",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Música de ritmo lento.",
    "o": "Perceber e mover as partes do corpo de forma isolada, como um boneco articulado.",
    "p": [
      "Explique que cada criança será um boneco de lata, de movimentos duros, e que o colega dá corda nas costas.",
      "O “dono” gira o dedo nas costas do boneco, que anda devagar movendo braços e pernas separadamente.",
      "Quando a corda acaba, o boneco para como estátua.",
      "Troquem de papel e variem a velocidade."
    ],
    "v": "Boneco que move só os braços ou só as pernas; robôs em fila.",
    "l": "Perguntar quais partes do corpo foram mais difíceis de mover isoladas."
  },
  {
    "id": 29,
    "t": "Cabeça, ombro, joelho e pé",
    "c": "co",
    "u": "Danças",
    "a": [
      1,
      2,
      3
    ],
    "tm": 10,
    "m": "Cantiga conhecida; sem outro material.",
    "o": "Nomear e tocar partes do corpo seguindo um ritmo.",
    "p": [
      "Em círculo, cantem a cantiga tocando cada parte do corpo na hora em que ela é nomeada.",
      "Repitam mais rápido e depois mais devagar.",
      "Omitam a palavra de uma das partes e façam só o gesto.",
      "Inventem uma parte nova para o verso, como cotovelo ou orelha."
    ],
    "v": "Em duplas, espelhando o colega; mudar a velocidade.",
    "l": "Cada criança nomeia a parte nova que acrescentou."
  },
  {
    "id": 30,
    "t": "Contorno do corpo",
    "c": "co",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 25,
    "m": "Papel pardo ou jornal, giz de cera ou canetinha.",
    "o": "Reconhecer o contorno do próprio corpo e localizar suas partes.",
    "p": [
      "Em duplas, uma criança deita sobre o papel e a outra contorna o seu corpo.",
      "Ao levantar, completam os detalhes: olhos, mãos, dedos, roupa.",
      "Pedem ao colega que aponte e diga o nome de partes do corpo no desenho.",
      "Exponham os desenhos na parede."
    ],
    "v": "Contorno só das mãos e dos pés; marcar as articulações com bolinhas.",
    "l": "Escrever ou ditar o nome de cada parte do corpo, se quiser."
  },
  {
    "id": 31,
    "t": "Seu mestre mandou",
    "c": "la",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Sem material.",
    "o": "Executar comandos que usam direita e esquerda.",
    "p": [
      "O professor dá comandos: “seu mestre mandou levantar a mão direita”.",
      "A turma só executa quando o comando começa com “seu mestre mandou”.",
      "Aos poucos, combine lados: “mão esquerda no joelho direito”.",
      "Convide uma criança para ser o mestre."
    ],
    "v": "Fita colorida no punho direito; comandos de dois movimentos em sequência.",
    "l": "O mestre explica como sabe qual lado é o direito."
  },
  {
    "id": 32,
    "t": "Pegadas coloridas",
    "c": "la",
    "u": "Brincadeiras e jogos",
    "a": [
      1,
      2,
      3
    ],
    "tm": 15,
    "m": "Papel colorido recortado em formato de pé (uma cor para cada lado) e fita adesiva.",
    "o": "Posicionar o pé direito e o esquerdo de acordo com o modelo.",
    "p": [
      "Cole no chão uma trilha de pegadas, alternando direita e esquerda em cores diferentes.",
      "A criança percorre a trilha pisando cada pé na pegada da sua cor.",
      "Depois, mostre só as duas primeiras pegadas e a criança continua a sequência de memória.",
      "Em duplas, uma monta a trilha e a outra percorre."
    ],
    "v": "Pegadas de mãos; trilha mais longa; passar em um pé só.",
    "l": "Descrever em voz alta com qual pé começou."
  },
  {
    "id": 33,
    "t": "Chute com os dois pés",
    "c": "la",
    "u": "Brincadeiras e jogos",
    "a": [
      2,
      3
    ],
    "tm": 20,
    "m": "Bola leve e cones para formar um gol pequeno.",
    "o": "Chutar a bola com o pé direito e com o esquerdo, observando a preferência.",
    "p": [
      "Forme duplas de frente, com um gol de dois cones atrás de cada uma.",
      "Cada criança chuta a bola devagar para o colega com o pé direito.",
      "Depois, repete com o esquerdo.",
      "Em seguida, três chutes ao gol com cada pé, anotando em qual lado acertou mais."
    ],
    "v": "Mudar a distância; tentar parar a bola com o pé contrário.",
    "l": "Comparar com qual pé ficou mais fácil, sem tratar isso como certo ou errado."
  }
];

export const BASE_CRITERIA: Record<number, string[]> = {
  "1": [
    "Atravessa a linha sem sair dela",
    "Mantém braços e tronco estáveis, sem balançar"
  ],
  "2": [
    "Sustenta o equilíbrio em um pé por dez segundos",
    "Mantém a perna levantada sem apoiá-la no chão"
  ],
  "3": [
    "Salta de um pé só pelo corredor inteiro",
    "Não pisa nas cordas"
  ],
  "4": [
    "Forma a bolinha firme com uma só mão",
    "Acerta o alvo ao menos uma vez em cinco lançamentos"
  ],
  "5": [
    "Pega o objeto com a pinça sem soltá-lo no caminho",
    "Leva o objeto até a caixa sem deixá-lo cair"
  ],
  "6": [
    "Cumpre comandos de posição (entre, em cima, atrás)",
    "Segue o trajeto na ordem dada"
  ],
  "7": [
    "Localiza canto, centro e margem quando pedido",
    "Percorre o retângulo linha por linha, da esquerda para a direita"
  ],
  "8": [
    "Forma a figura pedida no sinal combinado",
    "Mantém a forma ao trocar de lugar"
  ],
  "9": [
    "Repete a sequência de sons curtos e longos",
    "Mantém o ritmo até o fim da sequência"
  ],
  "10": [
    "Imita os movimentos do colega no mesmo ritmo",
    "Aponta a parte do corpo que nomeou"
  ],
  "11": [
    "Contorna o cone do lado pedido",
    "Acerta mão e pé direitos e esquerdos nos comandos"
  ],
  "12": [
    "Lança o saquinho na direção do alvo escolhido",
    "Ajusta a força quando a distância muda"
  ],
  "13": [
    "Salta em um pé nas casas simples sem pisar na linha",
    "Pega a pedrinha sem perder o equilíbrio"
  ],
  "14": [
    "Caminha até o cone com a bolinha na colher",
    "Recomeça sem ajuda quando a bolinha cai"
  ],
  "15": [
    "Sobe nas latas e se mantém em pé",
    "Caminha 4 metros em linha reta"
  ],
  "16": [
    "Salta sobre a corda no tempo certo",
    "Encadeia ao menos três saltos seguidos"
  ],
  "17": [
    "Corre mudando de direção sem sair da área",
    "Para quando é pego ou ao sinal"
  ],
  "18": [
    "Segue a sequência de pés abertos e juntos",
    "Mantém o ritmo marcado pelo professor"
  ],
  "19": [
    "Joga uma pedrinha e pega outra antes de ela cair",
    "Recolhe as pedrinhas na ordem do jogo"
  ],
  "20": [
    "Lança a bolinha com o polegar e o indicador",
    "Direciona a bolinha para o triângulo"
  ],
  "21": [
    "Enfia os macarrões um a um, sem ajuda",
    "Segue o padrão escolhido até o fim"
  ],
  "22": [
    "Caminha com direção sem sair da área",
    "Encontra um colega guiado pelo som"
  ],
  "23": [
    "Ocupa a casa escolhida pela equipe",
    "Explica onde se posicionou"
  ],
  "24": [
    "Passa a bola por cima e por baixo na ordem combinada",
    "Passa a bola pelo lado indicado"
  ],
  "25": [
    "Anda ao ritmo da música e para quando ela pára",
    "Senta quando a música termina"
  ],
  "26": [
    "Passa a bola no ritmo da cantiga",
    "Pára o movimento quando a música pára"
  ],
  "27": [
    "Bate palmas no ritmo da parlenda",
    "Coordena as palmas com as do colega"
  ],
  "28": [
    "Move uma parte do corpo de cada vez",
    "Para como estátua quando a corda acaba"
  ],
  "29": [
    "Toca a parte do corpo no momento em que é nomeada",
    "Acompanha o ritmo quando a velocidade aumenta"
  ],
  "30": [
    "Aponta e nomeia partes do corpo no desenho",
    "Completa o desenho com as partes principais"
  ],
  "31": [
    "Executa o comando com o lado certo",
    "Só executa quando o comando vem com a frase combinada"
  ],
  "32": [
    "Pisa cada pé na pegada do lado certo",
    "Continua a sequência de memória"
  ],
  "33": [
    "Chuta com o pé direito e com o esquerdo",
    "Dirige o chute ao colega ou ao gol"
  ]
};

export function formatYears(years: number[]): string {
  if (!years.length) return "Sem ano definido";
  if (years.length === 1) return `${years[0]}º ano`;
  return `${years[0]}º ao ${years[years.length - 1]}º ano`;
}

export function formatDateBR(iso: string): string {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}
