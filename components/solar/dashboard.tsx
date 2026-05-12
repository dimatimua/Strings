'use client'

import { useState } from 'react'
import { PanelSearch } from './panel-search'
import { ResultsTable } from './results-table'
import { type SolarPanel } from '@/lib/solar-panels'
import { Sun, ShieldCheck, Database, FileText } from 'lucide-react'
import { useLanguage } from '@/components/language-provider' // Підключаємо мову

export function SolarDashboard() {
  const { t } = useLanguage() // Ініціалізуємо переклад
  
  const [selectedPanel, setSelectedPanel] = useState<SolarPanel | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSearchWeb = async (query: string) => {
    if (!query) return
    setLoading(true)
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, action: 'web' }),
      })
      const data = await res.json()
      if (data && !data.error) {
        setSelectedPanel(data)
      } else {
        alert(t('webSearchError')) // Переклад помилки
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-foreground selection:bg-orange-500/30">
      <header className="border-b border-white/5 bg-black/40 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Sun className="h-7 w-7 text-yellow-500 animate-pulse" />
              <div className="absolute inset-0 bg-yellow-500/20 blur-xl rounded-full" />
            </div>
            <h1 className="text-xl font-black tracking-tighter uppercase italic text-white">
              TIM-Energy <span className="text-orange-500">STRINGS</span>
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-6 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              {t('aiScanner')}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        <div className="max-w-3xl mx-auto w-full">
          <PanelSearch 
            onSelectPanel={setSelectedPanel} 
            selectedPanel={selectedPanel}
            onSearchWeb={handleSearchWeb}
            isLoading={loading}
          />
        </div>
        
        {selectedPanel ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in zoom-in-95 duration-700">
            <div className="lg:col-span-8">
              <ResultsTable panel={selectedPanel} />
            </div>
            
            <div className="lg:col-span-4 space-y-6">
              <div className="glass p-8 rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Database className="h-16 w-16" />
                </div>
                
                <h3 className="font-black text-xs uppercase tracking-[0.2em] text-orange-500 mb-6">
                  {t('modulePassport')}
                </h3>
                
                <div className="space-y-5">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      {t('panelModel')}
                    </p>
                    <p className="text-lg font-bold text-white leading-tight">
                      {selectedPanel.model || (selectedPanel as any).model_name}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Voc (STC)</p>
                      <p className="text-xl font-mono font-black text-blue-400">{selectedPanel.voc}V</p>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Power</p>
                      <p className="text-xl font-mono font-black text-orange-400">{selectedPanel.power}W</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/5">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">
                      {t('manufacturer')}
                    </p>
                    <p className="font-bold text-white">{selectedPanel.manufacturer}</p>
                  </div>

                  {(selectedPanel as any).pdf_url && (
                    <div className="pt-4">
                      <a 
                        href={(selectedPanel as any).pdf_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center gap-2 p-3 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-xl text-blue-400 transition-colors group/pdf"
                      >
                        <FileText className="h-5 w-5 group-hover/pdf:scale-110 transition-transform" />
                        <span className="font-bold text-sm uppercase tracking-wider">
                          {t('openDatasheet')}
                        </span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  )
}