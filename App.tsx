import React, { useState, useEffect } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { OracleView } from './components/OracleView';
import { AppSettings, OracleCard, DEFAULT_SETTINGS, DEFAULT_CARDS } from './types';
import { STORAGE_KEY_CARDS, STORAGE_KEY_SETTINGS } from './constants';

const App: React.FC = () => {
  const [view, setView] = useState<'oracle' | 'admin'>('oracle');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [cards, setCards] = useState<OracleCard[]>(DEFAULT_CARDS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load data from localStorage
    const savedSettings = localStorage.getItem(STORAGE_KEY_SETTINGS);
    const savedCards = localStorage.getItem(STORAGE_KEY_CARDS);

    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
    if (savedCards) {
      setCards(JSON.parse(savedCards));
    }

    // Check hash for routing (initial load only)
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#admin') {
        setView('admin');
      } else if (hash === '' || hash === '#') {
        setView('oracle');
      }
    };

    handleHashChange(); 
    window.addEventListener('hashchange', handleHashChange);
    setLoading(false);

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSaveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(newSettings));
  };

  const handleSaveCards = (newCards: OracleCard[]) => {
    setCards(newCards);
    localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(newCards));
  };

  // Internal navigation handlers to bypass browser security restrictions on iframes
  const handleOpenAdmin = () => {
    setView('admin');
    // Try to update hash for history, but catch error if blocked
    try { window.history.pushState(null, '', '#admin'); } catch(e) {}
  };

  const handleOpenOracle = () => {
    setView('oracle');
    // Try to update hash for history, but catch error if blocked
    try { window.history.pushState(null, '', '#'); } catch(e) {}
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">Carregando Oráculo...</div>;

  return (
    <>
      {view === 'admin' ? (
        <AdminPanel 
          settings={settings} 
          cards={cards} 
          onSaveSettings={handleSaveSettings}
          onSaveCards={handleSaveCards}
          onBackToOracle={handleOpenOracle}
        />
      ) : (
        <OracleView 
          settings={settings} 
          cards={cards} 
          onOpenAdmin={handleOpenAdmin}
        />
      )}
    </>
  );
};

export default App;