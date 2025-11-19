import React, { useState, useEffect } from 'react';
import { AppSettings, OracleCard } from '../types';
import { YouTubeEmbed } from './YouTubeEmbed';
import { Sparkles, RefreshCcw, X, Settings } from 'lucide-react';

interface OracleViewProps {
  settings: AppSettings;
  cards: OracleCard[];
  onOpenAdmin: () => void;
}

export const OracleView: React.FC<OracleViewProps> = ({ settings, cards, onOpenAdmin }) => {
  const [shuffledCards, setShuffledCards] = useState<OracleCard[]>([]);
  const [selectedCard, setSelectedCard] = useState<OracleCard | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isShuffling, setIsShuffling] = useState(true);

  // Shuffle cards on mount or reset
  const shuffleDeck = () => {
    if (cards.length === 0) return;
    setIsShuffling(true);
    setSelectedCard(null);
    setIsRevealed(false);
    
    // Simple Fisher-Yates shuffle, picking 9 cards if available, or repeating if not enough
    let pool = [...cards];
    if (pool.length < 9 && pool.length > 0) {
      while (pool.length < 9) {
        pool = [...pool, ...cards];
      }
    }
    
    // Actual shuffle
    const deck = pool.sort(() => 0.5 - Math.random()).slice(0, 9);
    
    // Small delay for animation effect
    setTimeout(() => {
      setShuffledCards(deck);
      setIsShuffling(false);
    }, 600);
  };

  useEffect(() => {
    shuffleDeck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards]);

  const handleCardClick = (card: OracleCard) => {
    if (selectedCard) return; // Prevent multiple clicks
    setSelectedCard(card);
    setTimeout(() => setIsRevealed(true), 300);
  };

  const handleNewConsultation = () => {
    setIsRevealed(false);
    setTimeout(() => {
      setSelectedCard(null);
      shuffleDeck();
    }, 500);
  };

  // Calculate fan position
  const getCardStyle = (index: number, total: number) => {
    const center = Math.floor(total / 2);
    const spread = 6; // Degrees between cards
    const rotate = (index - center) * spread;
    const yOffset = Math.abs(index - center) * 10; // Arch effect
    
    if (selectedCard) {
       // If this is the selected card, center it (logic handled in render conditional usually, but here we animate out)
       // Actually, we'll hide the fan when selected and show the modal.
       return {};
    }

    return {
      transform: `rotate(${rotate}deg) translateY(${yOffset}px)`,
      zIndex: index,
      transitionDelay: `${index * 50}ms`
    };
  };

  return (
    <div 
      className="min-h-screen w-full flex flex-col items-center relative overflow-hidden transition-colors duration-700"
      style={{ 
        backgroundColor: settings.backgroundColor,
        color: settings.textColor
      }}
    >
      {/* Admin Access Button (Discreet) */}
      <button
        onClick={onOpenAdmin}
        className="fixed bottom-4 right-4 z-50 p-3 bg-black/20 hover:bg-black/60 backdrop-blur-sm rounded-full text-white/40 hover:text-white transition-all duration-300 cursor-pointer"
        title="Acesso Administrativo (Editar Cartas)"
      >
        <Settings className="w-6 h-6" />
      </button>

      {/* Background Image Overlay */}
      <div 
        className="absolute inset-0 opacity-30 pointer-events-none bg-cover bg-center z-0"
        style={{ backgroundImage: `url(${settings.backgroundImage})` }}
      />

      {/* Content Container */}
      <div className="relative z-10 w-full max-w-4xl px-4 py-8 flex flex-col items-center min-h-screen">
        
        {/* Header */}
        <header className="text-center mb-8 animate-fade-in-down">
          <h1 className="font-display text-4xl md:text-6xl font-bold mb-4 drop-shadow-lg tracking-wider">
            {settings.appTitle}
          </h1>
          <div 
            className="font-body text-lg md:text-xl max-w-2xl mx-auto opacity-90 leading-relaxed p-4 rounded-xl backdrop-blur-sm bg-black/10 border border-white/10"
          >
            {settings.introText}
          </div>
        </header>

        {/* Card Fan Area */}
        <div className="flex-grow flex items-center justify-center w-full relative mt-8 mb-20 h-[400px]">
          {isShuffling ? (
             <div className="flex flex-col items-center gap-4 animate-pulse">
               <Sparkles className="w-12 h-12 text-yellow-400 animate-spin-slow" />
               <p className="font-display text-xl">Embaralhando as energias...</p>
             </div>
          ) : (
            !selectedCard && (
              <div className="relative w-full h-full flex justify-center items-end pb-10 perspective-1000">
                {shuffledCards.map((card, index) => (
                  <button
                    key={`${card.id}-${index}`}
                    onClick={() => handleCardClick(card)}
                    className="absolute w-32 h-48 md:w-40 md:h-60 rounded-xl shadow-2xl transition-all duration-500 hover:-translate-y-6 hover:scale-110 cursor-pointer origin-bottom-center border-2 border-white/20 group"
                    style={getCardStyle(index, 9)}
                  >
                    {/* Card Back */}
                    <div className="w-full h-full rounded-xl overflow-hidden relative bg-gray-900">
                        <img 
                            src={settings.cardBackImage} 
                            alt="Verso da carta" 
                            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                        <div className="absolute bottom-2 left-0 w-full text-center font-display text-xs text-white/70">
                            Oráculo
                        </div>
                    </div>
                  </button>
                ))}
              </div>
            )
          )}
        </div>
      </div>

      {/* Reveal Modal/Overlay */}
      {selectedCard && (
        <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-700 ${isRevealed ? 'opacity-100' : 'opacity-0'}`}>
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => { /* Optional: close on bg click */ }}></div>
          
          <div className="relative bg-white/10 border border-white/20 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col md:flex-row animate-scale-up">
             <button 
                onClick={handleNewConsultation}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors z-10"
                title="Fechar"
             >
                <X className="w-6 h-6" />
             </button>

             {/* Left: Card Image */}
             <div className="w-full md:w-1/3 p-6 flex items-center justify-center bg-black/20">
                <div className="card-3d-wrapper w-64 h-96">
                   <div className={`card-3d-inner relative w-full h-full ${isRevealed ? 'card-flipped' : ''}`}>
                        {/* Front (actually back of card initially visible) */}
                        <div className="card-front rounded-xl overflow-hidden shadow-xl border border-white/10">
                            <img src={settings.cardBackImage} alt="Verso" className="w-full h-full object-cover" />
                        </div>
                        {/* Back (Reveal face) */}
                        <div className="card-back rounded-xl overflow-hidden shadow-xl border border-white/10">
                             <img src={selectedCard.coverImage} alt={selectedCard.title} className="w-full h-full object-cover" />
                             <div className="absolute bottom-0 inset-x-0 bg-black/60 p-2 text-center font-display font-bold">
                                {selectedCard.title}
                             </div>
                        </div>
                   </div>
                </div>
             </div>

             {/* Right: Content */}
             <div className="w-full md:w-2/3 p-6 md:p-10 flex flex-col text-left">
                <h2 className="font-display text-3xl font-bold mb-2 text-yellow-300 border-b border-white/10 pb-2">
                    {selectedCard.title}
                </h2>
                
                <div className="space-y-6 overflow-y-auto custom-scrollbar pr-2">
                    {/* Lyrics */}
                    <div className="bg-black/20 p-4 rounded-lg italic font-body text-lg leading-relaxed border-l-4" style={{ borderColor: settings.accentColor }}>
                        <p className="whitespace-pre-line">{selectedCard.lyrics}</p>
                    </div>

                    {/* Complementary Text */}
                    <div>
                        <h3 className="font-display text-xl font-semibold mb-2 flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-purple-300" />
                            Mensagem do Oráculo
                        </h3>
                        <p className="font-body text-base leading-relaxed opacity-90">
                            {selectedCard.complementaryText}
                        </p>
                    </div>

                    {/* YouTube */}
                    {selectedCard.youtubeUrl && (
                        <div>
                            <YouTubeEmbed url={selectedCard.youtubeUrl} />
                        </div>
                    )}
                </div>

                <div className="mt-8 pt-4 border-t border-white/10 flex justify-center">
                    <button
                        onClick={handleNewConsultation}
                        className="flex items-center gap-2 px-8 py-3 rounded-full font-bold text-black transition-transform hover:scale-105 active:scale-95 shadow-lg"
                        style={{ backgroundColor: settings.accentColor }}
                    >
                        <RefreshCcw className="w-5 h-5" />
                        Nova Consulta
                    </button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};