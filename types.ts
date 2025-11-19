export interface OracleCard {
  id: string;
  title: string;
  lyrics: string;
  complementaryText: string;
  youtubeUrl: string;
  coverImage: string; // URL
}

export interface AppSettings {
  appTitle: string;
  introText: string;
  backgroundColor: string; // e.g., #1a1a2e
  accentColor: string; // e.g., #e94560
  textColor: string; // e.g., #ffffff
  backgroundImage: string; // URL
  cardBackImage: string; // URL for the back of the card (the generic "oracle" side)
}

export const DEFAULT_SETTINGS: AppSettings = {
  appTitle: "Oráculo da Canção",
  introText: "Respire fundo, concentre-se em uma questão e escolha uma carta. A música revelará a resposta que sua alma precisa ouvir.",
  backgroundColor: "#2e1065", // deep purple
  accentColor: "#fbbf24", // amber-400
  textColor: "#ffffff",
  backgroundImage: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2094&auto=format&fit=crop",
  cardBackImage: "https://images.unsplash.com/photo-1601314002592-b8734bca6604?q=80&w=600&auto=format&fit=crop"
};

export const DEFAULT_CARDS: OracleCard[] = [
  {
    id: '1',
    title: "O Sol da Manhã",
    lyrics: "O sol nasce, a vida renova\nEsqueça a dor, comece a prova\nDe amar a si mesmo, sem condição\nAbrindo as portas do coração.",
    complementaryText: "Esta carta fala sobre novos inícios. Assim como o sol dissipa a escuridão, é hora de deixar o passado para trás e focar na luz que habita em você.",
    youtubeUrl: "https://www.youtube.com/watch?v=dummy1",
    coverImage: "https://picsum.photos/300/450?random=1"
  },
  {
    id: '2',
    title: "Rio que Flui",
    lyrics: "Água corre, não para jamais\nLeva as mágoas, traz a paz\nConfie no fluxo, solte o controle\nDeixe que a vida te console.",
    complementaryText: "A resistência causa sofrimento. A mensagem aqui é fluidez. Aceite as mudanças que estão ocorrendo, pois elas estão te levando para onde você precisa estar.",
    youtubeUrl: "https://www.youtube.com/watch?v=dummy2",
    coverImage: "https://picsum.photos/300/450?random=2"
  }
];