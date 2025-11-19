import React, { useState, useRef } from 'react';
import { AppSettings, OracleCard } from '../types';
import { generateCardInterpretation } from '../services/geminiService';
import { Plus, Trash2, Edit2, Save, Eye, Share2, Wand2, Loader2, Settings, Music, X, Upload, Image as ImageIcon, ArrowLeft, Download, Copy, Check } from 'lucide-react';

interface AdminPanelProps {
  settings: AppSettings;
  cards: OracleCard[];
  onSaveSettings: (s: AppSettings) => void;
  onSaveCards: (c: OracleCard[]) => void;
  onBackToOracle: () => void;
}

// Helper to compress and convert image to Base64
const processImageFile = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // Max dimensions to prevent localStorage overflow
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Compress to JPEG with 0.7 quality
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl);
      };
      img.onerror = reject;
      if (e.target?.result) {
          img.src = e.target.result as string;
      }
    };
    reader.readAsDataURL(file);
  });
};

// Component for Image Input (URL or File)
const ImagePicker: React.FC<{ 
    label: string; 
    value: string; 
    onChange: (val: string) => void; 
    helperText?: string 
}> = ({ label, value, onChange, helperText }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [loading, setLoading] = useState(false);

    const handleFileClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setLoading(true);
            try {
                const base64 = await processImageFile(file);
                onChange(base64);
            } catch (err) {
                alert("Erro ao processar a imagem. Tente uma imagem menor.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <div className="mb-4">
            <label className="block text-sm font-bold mb-2 text-slate-700">{label}</label>
            <div className="flex gap-3 items-start">
                <div className="relative w-24 h-24 bg-slate-200 rounded-lg overflow-hidden border border-slate-300 flex-shrink-0 group">
                    {value ? (
                        <img src={value} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <ImageIcon size={24} />
                        </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer" onClick={handleFileClick}>
                         <Edit2 className="text-white" size={20} />
                    </div>
                </div>
                
                <div className="flex-grow space-y-2">
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            className="flex-grow p-2 border rounded text-xs font-mono text-slate-600 focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Cole uma URL..."
                        />
                        <button 
                            onClick={handleFileClick}
                            className="bg-slate-800 text-white px-3 py-2 rounded flex items-center gap-2 text-sm hover:bg-slate-700 transition-colors whitespace-nowrap"
                            disabled={loading}
                        >
                            {loading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                            {loading ? '...' : 'Do PC'}
                        </button>
                    </div>
                    <p className="text-xs text-slate-500">
                        {helperText || "Cole o link da imagem ou carregue do seu computador."}
                    </p>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                    />
                </div>
            </div>
        </div>
    );
};

export const AdminPanel: React.FC<AdminPanelProps> = ({ settings, cards, onSaveSettings, onSaveCards, onBackToOracle }) => {
  const [activeTab, setActiveTab] = useState<'content' | 'appearance'>('content');
  const [editingCard, setEditingCard] = useState<OracleCard | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportData, setExportData] = useState('');
  const [copied, setCopied] = useState(false);
  
  // Local state for form inputs
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);

  const handleSaveSettings = () => {
    try {
        onSaveSettings(localSettings);
        alert('Configurações salvas com sucesso!');
    } catch (e) {
        alert('Erro ao salvar! Talvez as imagens sejam muito grandes. Tente usar imagens menores.');
    }
  };

  const handleAddNewCard = () => {
    const newCard: OracleCard = {
      id: Date.now().toString(),
      title: '',
      lyrics: '',
      complementaryText: '',
      youtubeUrl: '',
      coverImage: 'https://picsum.photos/300/450'
    };
    setEditingCard(newCard);
  };

  const handleDeleteCard = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta carta?')) {
      onSaveCards(cards.filter(c => c.id !== id));
    }
  };

  const handleSaveCard = (card: OracleCard) => {
    try {
        const exists = cards.find(c => c.id === card.id);
        if (exists) {
            onSaveCards(cards.map(c => c.id === card.id ? card : c));
        } else {
            onSaveCards([...cards, card]);
        }
        setEditingCard(null);
    } catch (e) {
        alert('Erro ao salvar carta! O armazenamento pode estar cheio. Tente usar imagens otimizadas.');
    }
  };

  const handleGenerateAI = async () => {
    if (!editingCard?.title || !editingCard?.lyrics) {
      alert("Por favor, preencha o título e a letra da música antes de gerar a interpretação.");
      return;
    }

    setIsGenerating(true);
    try {
        const interpretation = await generateCardInterpretation(editingCard.title, editingCard.lyrics);
        setEditingCard({
            ...editingCard,
            complementaryText: interpretation
        });
    } catch (error) {
        alert("Erro ao gerar interpretação. Verifique a conexão ou a chave de API.");
    } finally {
        setIsGenerating(false);
    }
  };

  const copyLink = () => {
      const url = window.location.href.split('#')[0];
      navigator.clipboard.writeText(url).then(() => {
          alert("Link do Oráculo copiado para a área de transferência!");
      });
  };

  const handleExportData = () => {
      const data = {
          settings: settings,
          cards: cards
      };
      setExportData(JSON.stringify(data, null, 2));
      setShowExportModal(true);
      setCopied(false);
  };

  const copyExportData = () => {
      navigator.clipboard.writeText(exportData).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 3000);
      });
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-body pb-20">
      {/* Admin Header */}
      <nav className="bg-slate-900 text-white p-4 shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
             <div className="bg-yellow-500 p-2 rounded-full text-slate-900">
                <Settings size={20} />
             </div>
             <div>
                <h1 className="text-xl font-bold font-display text-yellow-400 leading-none">Painel Administrativo</h1>
                <span className="text-xs text-slate-400">Oráculo Musical</span>
             </div>
          </div>
          <div className="flex gap-3 w-full md:w-auto flex-wrap justify-center">
            <button 
                onClick={onBackToOracle}
                className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded flex items-center gap-2 transition-colors border border-slate-600 text-white text-sm"
            >
                <ArrowLeft size={16} /> Voltar
            </button>
            <button 
                onClick={handleExportData}
                className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded flex items-center gap-2 transition-colors shadow-lg text-sm font-bold"
                title="Exporte os dados para enviar ao desenvolvedor"
            >
                <Download size={16} /> Exportar Dados
            </button>
            <button 
                onClick={copyLink}
                className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded flex items-center gap-2 transition-colors shadow-lg text-sm font-bold"
            >
                <Share2 size={16} /> Link
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-4 md:p-8">
        
        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-slate-300">
            <button 
                onClick={() => setActiveTab('content')}
                className={`px-6 py-3 rounded-t-xl font-bold flex items-center gap-2 transition-all ${activeTab === 'content' ? 'bg-white text-blue-600 shadow-sm border border-slate-200 border-b-transparent translate-y-[1px]' : 'text-slate-500 hover:bg-slate-200 hover:text-slate-700'}`}
            >
                <Music size={20} /> Cartas e Músicas
            </button>
            <button 
                onClick={() => setActiveTab('appearance')}
                className={`px-6 py-3 rounded-t-xl font-bold flex items-center gap-2 transition-all ${activeTab === 'appearance' ? 'bg-white text-blue-600 shadow-sm border border-slate-200 border-b-transparent translate-y-[1px]' : 'text-slate-500 hover:bg-slate-200 hover:text-slate-700'}`}
            >
                <Settings size={20} /> Aparência e Cores
            </button>
        </div>

        {/* Content Tab */}
        {activeTab === 'content' && (
            <div className="animate-fade-in">
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Gerenciar Baralho</h2>
                        <p className="text-slate-500">Adicione, edite ou remova as cartas do seu oráculo.</p>
                    </div>
                    <button 
                        onClick={handleAddNewCard}
                        className="bg-green-600 text-white px-6 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-green-700 transition-transform hover:scale-105 shadow-lg active:scale-95"
                    >
                        <Plus size={20} /> Nova Carta
                    </button>
                </div>

                {cards.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
                        <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                            <Music size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-600">Nenhuma carta criada</h3>
                        <p className="text-slate-500 mb-4">Comece adicionando a primeira música ao seu oráculo.</p>
                        <button onClick={handleAddNewCard} className="text-blue-600 font-bold hover:underline">Criar Carta Agora</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {cards.map(card => (
                            <div key={card.id} className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all border border-slate-200 overflow-hidden flex flex-col">
                                <div className="relative h-48 bg-slate-100 overflow-hidden">
                                    {card.coverImage ? (
                                        <img src={card.coverImage} alt={card.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageIcon size={48} /></div>
                                    )}
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                                    <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button 
                                            onClick={() => handleDeleteCard(card.id)}
                                            className="bg-white/90 p-2 rounded-full text-red-600 hover:bg-red-600 hover:text-white transition-colors shadow-sm"
                                            title="Excluir"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                                <div className="p-5 flex-grow flex flex-col">
                                    <h3 className="font-bold text-lg mb-1 text-slate-800 truncate">{card.title || "Sem título"}</h3>
                                    <p className="text-sm text-slate-500 mb-4 line-clamp-3 italic flex-grow">
                                        "{card.lyrics || "..."}"
                                    </p>
                                    <button 
                                        onClick={() => setEditingCard(card)}
                                        className="w-full mt-auto border border-slate-200 bg-slate-50 rounded-lg py-2.5 flex justify-center items-center gap-2 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 text-sm font-bold transition-colors"
                                    >
                                        <Edit2 size={16} /> Editar Carta
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )}

        {/* Appearance Tab */}
        {activeTab === 'appearance' && (
            <div className="max-w-4xl mx-auto animate-fade-in">
                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100">
                        <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                            <Settings size={24} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Configurações Visuais</h2>
                            <p className="text-slate-500 text-sm">Personalize a aparência do seu oráculo.</p>
                        </div>
                    </div>
                    
                    <div className="space-y-8">
                        {/* Basic Info */}
                        <div className="grid grid-cols-1 gap-6">
                            <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700">Título do Oráculo</label>
                                <input 
                                    type="text" 
                                    value={localSettings.appTitle}
                                    onChange={(e) => setLocalSettings({...localSettings, appTitle: e.target.value})}
                                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                                    placeholder="Ex: Oráculo das Estrelas"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700">Texto de Introdução</label>
                                <textarea 
                                    value={localSettings.introText}
                                    onChange={(e) => setLocalSettings({...localSettings, introText: e.target.value})}
                                    className="w-full p-3 border border-slate-300 rounded-lg h-24 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow resize-none"
                                    placeholder="Mensagem que aparece antes de tirar as cartas..."
                                />
                            </div>
                        </div>

                        {/* Images */}
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                            <h3 className="font-bold text-slate-800 mb-4">Imagens de Fundo e Cartas</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <ImagePicker 
                                    label="Imagem de Fundo da Página" 
                                    value={localSettings.backgroundImage} 
                                    onChange={(val) => setLocalSettings({...localSettings, backgroundImage: val})}
                                    helperText="Recomendado: Imagem escura e abstrata."
                                />
                                <ImagePicker 
                                    label="Verso da Carta (Padrão)" 
                                    value={localSettings.cardBackImage} 
                                    onChange={(val) => setLocalSettings({...localSettings, cardBackImage: val})}
                                    helperText="Imagem que aparece antes da carta virar."
                                />
                            </div>
                        </div>

                        {/* Colors */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                             <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700">Cor de Fundo Principal</label>
                                <div className="flex items-center gap-2 bg-white p-1 rounded border border-slate-200">
                                    <input 
                                        type="color" 
                                        value={localSettings.backgroundColor}
                                        onChange={(e) => setLocalSettings({...localSettings, backgroundColor: e.target.value})}
                                        className="w-8 h-8 rounded border-none cursor-pointer"
                                    />
                                    <span className="text-xs font-mono text-slate-600">{localSettings.backgroundColor}</span>
                                </div>
                             </div>
                             <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700">Cor do Texto</label>
                                <div className="flex items-center gap-2 bg-white p-1 rounded border border-slate-200">
                                    <input 
                                        type="color" 
                                        value={localSettings.textColor}
                                        onChange={(e) => setLocalSettings({...localSettings, textColor: e.target.value})}
                                        className="w-8 h-8 rounded border-none cursor-pointer"
                                    />
                                    <span className="text-xs font-mono text-slate-600">{localSettings.textColor}</span>
                                </div>
                             </div>
                             <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700">Cor de Destaque</label>
                                <div className="flex items-center gap-2 bg-white p-1 rounded border border-slate-200">
                                    <input 
                                        type="color" 
                                        value={localSettings.accentColor}
                                        onChange={(e) => setLocalSettings({...localSettings, accentColor: e.target.value})}
                                        className="w-8 h-8 rounded border-none cursor-pointer"
                                    />
                                    <span className="text-xs font-mono text-slate-600">{localSettings.accentColor}</span>
                                </div>
                             </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex justify-end">
                            <button 
                                onClick={handleSaveSettings}
                                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl active:translate-y-0.5"
                            >
                                <Save size={20} /> Salvar Alterações
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>

      {/* Card Edit Modal */}
      {editingCard && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-scale-up">
                  
                  {/* Modal Header */}
                  <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                      <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                          {editingCard.id ? <Edit2 size={20} className="text-blue-600"/> : <Plus size={20} className="text-green-600"/>}
                          {editingCard.title ? `Editando: ${editingCard.title}` : 'Nova Carta'}
                      </h3>
                      <button onClick={() => setEditingCard(null)} className="text-slate-400 hover:text-slate-800 hover:bg-slate-200 rounded-full p-1 transition-colors">
                          <X size={24} />
                      </button>
                  </div>
                  
                  {/* Modal Body */}
                  <div className="flex-grow overflow-y-auto p-6 md:p-8 bg-white">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          
                          {/* Left Column: Content */}
                          <div className="space-y-6">
                              <div>
                                  <label className="block text-sm font-bold mb-2 text-slate-700">Título da Música</label>
                                  <input 
                                      type="text" 
                                      className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                      value={editingCard.title}
                                      onChange={(e) => setEditingCard({...editingCard, title: e.target.value})}
                                      placeholder="Ex: O Sol da Manhã"
                                  />
                              </div>

                              <div>
                                  <label className="block text-sm font-bold mb-2 text-slate-700">Letra da Música</label>
                                  <textarea 
                                      className="w-full p-3 border border-slate-300 rounded-lg h-40 focus:ring-2 focus:ring-blue-500 outline-none resize-none custom-scrollbar"
                                      value={editingCard.lyrics}
                                      onChange={(e) => setEditingCard({...editingCard, lyrics: e.target.value})}
                                      placeholder="Cole a letra da música aqui..."
                                  />
                              </div>

                              <div>
                                  <label className="block text-sm font-bold mb-2 text-slate-700">Link do Youtube</label>
                                  <input 
                                      type="text" 
                                      className="w-full p-3 border border-slate-300 rounded-lg font-mono text-sm"
                                      value={editingCard.youtubeUrl}
                                      onChange={(e) => setEditingCard({...editingCard, youtubeUrl: e.target.value})}
                                      placeholder="https://www.youtube.com/watch?v=..."
                                  />
                              </div>
                          </div>

                          {/* Right Column: Visuals & AI */}
                          <div className="space-y-6">
                              <ImagePicker 
                                  label="Capa da Carta"
                                  value={editingCard.coverImage}
                                  onChange={(val) => setEditingCard({...editingCard, coverImage: val})}
                                  helperText="A imagem que aparece quando a carta é revelada."
                              />

                              <div className="bg-purple-50 p-5 rounded-xl border border-purple-100">
                                   <div className="flex justify-between items-center mb-3">
                                        <label className="block text-sm font-bold text-purple-900">Mensagem do Oráculo</label>
                                        <button 
                                            onClick={handleGenerateAI}
                                            disabled={isGenerating}
                                            className="text-xs bg-purple-600 text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                                        >
                                            {isGenerating ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />}
                                            {isGenerating ? 'Gerando...' : 'Gerar com IA'}
                                        </button>
                                   </div>
                                  <textarea 
                                      className="w-full p-3 border border-purple-200 rounded-lg h-32 focus:ring-2 focus:ring-purple-500 outline-none resize-none bg-white"
                                      value={editingCard.complementaryText}
                                      onChange={(e) => setEditingCard({...editingCard, complementaryText: e.target.value})}
                                      placeholder="Texto de interpretação ou conselho..."
                                  />
                                  <p className="text-xs text-purple-600 mt-2">
                                    Dica: Preencha o título e a letra, depois clique em "Gerar com IA" para criar uma mensagem automática.
                                  </p>
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="p-5 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
                      <button 
                          onClick={() => setEditingCard(null)}
                          className="px-5 py-2.5 text-slate-600 hover:bg-slate-200 rounded-lg font-medium transition-colors"
                      >
                          Cancelar
                      </button>
                      <button 
                          onClick={() => handleSaveCard(editingCard)}
                          className="px-8 py-2.5 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all active:translate-y-0.5"
                      >
                          Salvar Carta
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col animate-scale-up">
                <div className="p-5 border-b border-slate-200 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-800">Exportar Dados para Publicação</h3>
                    <button onClick={() => setShowExportModal(false)} className="text-slate-400 hover:text-slate-800 hover:bg-slate-200 rounded-full p-1">
                        <X size={24} />
                    </button>
                </div>
                <div className="p-6 bg-slate-50 text-slate-600 space-y-4">
                    <p>Copie o código abaixo e envie para o desenvolvedor para que suas alterações sejam permanentes:</p>
                    <div className="relative">
                        <textarea 
                            readOnly
                            className="w-full h-64 p-4 border border-slate-300 rounded-lg bg-white font-mono text-xs focus:ring-2 focus:ring-blue-500 outline-none custom-scrollbar"
                            value={exportData}
                        />
                    </div>
                </div>
                <div className="p-5 border-t border-slate-200 flex justify-end gap-3">
                    <button 
                        onClick={() => setShowExportModal(false)}
                        className="px-5 py-2 text-slate-600 hover:bg-slate-200 rounded-lg font-medium"
                    >
                        Fechar
                    </button>
                    <button 
                        onClick={copyExportData}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 flex items-center gap-2 shadow-lg"
                    >
                        {copied ? <Check size={18} /> : <Copy size={18} />}
                        {copied ? 'Copiado!' : 'Copiar Código'}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
