'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { Search, X, Sun, Globe, Loader2, Database, Camera, CheckCircle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { solarPanels as staticPanels, type SolarPanel } from '@/lib/solar-panels'
// НОВЕ: Імпорт мови
import { useLanguage } from '@/components/language-provider'

interface PanelSearchProps {
  onSelectPanel: (panel: SolarPanel) => void
  selectedPanel: SolarPanel | null
  onSearchWeb: (query: string) => void
  isLoading?: boolean
}

export function PanelSearch({ onSelectPanel, selectedPanel, onSearchWeb, isLoading }: PanelSearchProps) {
  const { t } = useLanguage(); // Підключаємо переклад
  
  const [query, setQuery] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [dbResults, setDbResults] = useState<SolarPanel[]>([])
  const [isSearchingDb, setIsSearchingDb] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false)

  useEffect(() => {
    if (selectedPanel) {
      setQuery(selectedPanel.model);
      setIsFocused(false);
    }
  }, [selectedPanel]);

  useEffect(() => {
    const searchDb = async () => {
      if (query.length < 2) {
        setDbResults([]);
        return;
      }
      setIsSearchingDb(true);
      try {
        const res = await fetch('/api/search', {
          method: 'POST',
          body: JSON.stringify({ query, action: 'suggest' }),
        });
        const data = await res.json();
        if (Array.isArray(data)) {
          setDbResults(data);
        } else {
          setDbResults([]);
        }
      } catch (e) { 
        setDbResults([]);
      } finally { 
        setIsSearchingDb(false); 
      }
    };

    const timer = setTimeout(searchDb, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const allFilteredPanels = useMemo(() => {
    if (!query) return [];
    const normalizeLocal = (str: string) => {
      if (!str) return "";
      const map: Record<string, string> = { 'м': 'm', 'а': 'a', 'в': 'b', 'с': 'c', 'е': 'e', 'о': 'o', 'р': 'p', 'х': 'x', 'і': 'i', 'т': 't' };
      return str.toLowerCase().split('').map(c => map[c] || c).join('').replace(/[- ]/g, '');
    };
    const cleanQuery = normalizeLocal(query);
    const local = staticPanels.filter(p => 
      normalizeLocal(p.model).includes(cleanQuery) || 
      normalizeLocal(p.manufacturer).includes(cleanQuery)
    );
    const uniqueMap = new Map();
    [...local, ...dbResults].forEach(p => uniqueMap.set(p.model, p));
    return Array.from(uniqueMap.values());
  }, [query, dbResults]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsAnalyzingImage(true);
    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = scaleSize < 1 ? MAX_WIDTH : img.width;
          canvas.height = scaleSize < 1 ? img.height * scaleSize : img.height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6);
          try {
            const res = await fetch('/api/vision', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ image: compressedBase64 })
            });
            const data = await res.json();
            if (res.ok && data.model) {
              setQuery(data.model);
              setIsFocused(true);
            } else {
              alert(t('aiError')); // Використовуємо переклад
            }
          } catch (serverError) {
            alert(t('serverError')); // Використовуємо переклад
          } finally {
            setIsAnalyzingImage(false);
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    } catch (error) {
      alert(t('uploadError')); // Використовуємо переклад
      setIsAnalyzingImage(false);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const showDropdown = isFocused && query.length > 0;

  return (
    <div className="relative w-full space-y-4">
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
          <Sun className="h-5 w-5 text-orange-500" />
          {selectedPanel && query === selectedPanel.model ? (
            <CheckCircle className="h-5 w-5 text-green-500 animate-in zoom-in duration-300" />
          ) : (
            <Search className={`h-5 w-5 ${isSearchingDb ? 'animate-pulse text-orange-400' : 'text-muted-foreground'}`} />
          )}
        </div>
        
        <Input
          type="text"
          placeholder={t('placeholder')} // Використовуємо переклад
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          className={`h-16 pl-16 pr-24 text-lg bg-white/5 border-white/10 rounded-2xl shadow-inner text-white transition-all ${
            selectedPanel && query === selectedPanel.model 
              ? 'border-green-500/30' 
              : 'focus:border-orange-500/50'
          }`}
        />

        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {query && (
            <button onClick={() => { setQuery(''); onSelectPanel(null as any); }} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          )}
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isAnalyzingImage}
            className="p-2 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/20 rounded-xl transition-colors disabled:opacity-50"
          >
            {isAnalyzingImage ? <Loader2 className="h-5 w-5 text-orange-400 animate-spin" /> : <Camera className="h-5 w-5 text-orange-400" />}
          </button>
        </div>
      </div>

      {!query && (
        <div className="px-2 space-y-2 animate-in fade-in slide-in-from-top-1 duration-500">
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <Database className="h-4 w-4 mt-0.5 text-blue-400/70" />
            <p><span className="text-white/70 font-medium">{t('brandSearchTitle')}</span> {t('brandSearchDesc')}</p>
          </div>
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <Globe className="h-4 w-4 mt-0.5 text-orange-400/70" />
            <p><span className="text-white/70 font-medium">{t('aiSearchTitle')}</span> {t('aiSearchDesc')}</p>
          </div>
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <Camera className="h-4 w-4 mt-0.5 text-purple-400/70" />
            <p><span className="text-white/70 font-medium">{t('photoSearchTitle')}</span> {t('photoSearchDesc')}</p>
          </div>
        </div>
      )}

      {showDropdown && (
        <div className="absolute z-50 w-full mt-2 glass rounded-2xl overflow-hidden shadow-2xl max-h-96 overflow-y-auto border border-white/10">
          {allFilteredPanels.length > 0 ? (
            <ul className="divide-y divide-white/5">
              {allFilteredPanels.map((panel) => (
                <li key={panel.model}>
                  <button
                    onClick={() => { onSelectPanel(panel); setQuery(panel.model); setIsFocused(false); }}
                    className="w-full px-6 py-4 text-left hover:bg-orange-500/10 transition-colors flex items-center justify-between group"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-white group-hover:text-orange-400">{panel.model}</p>
                        {!staticPanels.find(p => p.model === panel.model) && (
                          <span title={t('fromDb')} className="flex items-center">
                            <Database className="h-3 w-3 text-blue-400 opacity-60" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{panel.manufacturer} • {panel.power}W</p>
                    </div>
                    <p className="font-mono text-sm text-blue-400">{panel.voc}V</p>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-6 py-10 text-center flex flex-col items-center">
              <p className="text-muted-foreground mb-4">{t('notFound')}</p>
              <button
                onClick={() => onSearchWeb(query)}
                className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95"
              >
                {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : <Globe className="h-5 w-5" />}
                {t('findWeb')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}