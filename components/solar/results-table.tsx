'use client'

import { useState, useEffect } from 'react'
import { Gauge, CheckCircle2, AlertTriangle, XCircle, ThermometerSnowflake, Zap, Plus, Minus, Info } from 'lucide-react'
import { type SolarPanel, inverterLimits } from '@/lib/solar-panels'

interface ResultsTableProps {
  panel: SolarPanel
}

function SafetyMeter({ percentage }: { percentage: number }) {
  let colorClass = 'bg-emerald-400'
  let textColor = 'text-emerald-400'
  let Icon = CheckCircle2
  let label = 'Мінімально'

  if (percentage > 100) {
    colorClass = 'bg-rose-600'; textColor = 'text-rose-500'; Icon = XCircle; label = 'Перевищення'
  } else if (percentage > 95) {
    colorClass = 'bg-yellow-500'; textColor = 'text-yellow-500'; Icon = AlertTriangle; label = 'Максимально'
  } else if (percentage > 85) {
    colorClass = 'bg-emerald-500'; textColor = 'text-emerald-500'; Icon = CheckCircle2; label = 'Оптимально'
  } else if (percentage < 70) {
    colorClass = 'bg-sky-400'; textColor = 'text-sky-400'; Icon = Info; label = 'Замало'
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-tight">
        <div className="flex items-center gap-1.5">
          <Icon className={`h-3.5 w-3.5 ${textColor}`} />
          <span className={textColor}>{label}</span>
        </div>
        <span className="font-mono text-muted-foreground">{isNaN(percentage) ? "0.0" : percentage.toFixed(1)}%</span>
      </div>
      <div className="h-2 bg-secondary/40 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
        <div 
          className={`h-full ${colorClass} transition-all duration-300 ease-out shadow-[0_0_8px_rgba(0,0,0,0.2)]`} 
          style={{ width: `${Math.min(percentage || 0, 100)}%` }} 
        />
      </div>
    </div>
  )
}

function ResultRow({ limit, vFrostSingle }: { limit: number, vFrostSingle: number }) {
  const [panelCount, setPanelCount] = useState(0)

  // Перераховуємо кількість панелей при зміні моделі АБО при зміні температури
  useEffect(() => {
    setPanelCount(vFrostSingle > 0 ? Math.floor(limit / vFrostSingle) : 0)
  }, [limit, vFrostSingle])

  const stringVoltage = panelCount * vFrostSingle
  const safetyPercentage = limit > 0 ? (stringVoltage / limit) * 100 : 0

  return (
    <tr className="group hover:bg-white/[0.03] transition-all duration-300">
      <td className="px-6 py-5">
        <div className="flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-blue-500/50" />
          <span className="font-mono font-bold text-blue-400 text-base">{limit}V</span>
        </div>
      </td>
      <td className="px-6 py-5">
        <div className="flex items-center justify-center gap-2">
          <button 
            onClick={() => setPanelCount(prev => Math.max(0, prev - 1))}
            disabled={panelCount <= 0}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-muted-foreground hover:text-white disabled:opacity-30 transition-all active:scale-90"
          >
            <Minus className="h-4 w-4" />
          </button>
          
          <span className="inline-flex w-14 justify-center py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 font-mono font-black text-xl shadow-inner">
            {panelCount}
          </span>

          <button 
            onClick={() => setPanelCount(prev => prev + 1)}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-muted-foreground hover:text-white transition-all active:scale-90"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </td>
      <td className="px-6 py-5 text-center font-mono text-emerald-400 font-bold text-base transition-colors">
        {stringVoltage > 0 ? stringVoltage.toFixed(1) : "0.0"}
        <span className="text-xs ml-0.5 opacity-70">V</span>
      </td>
      <td className="px-6 py-5">
        <SafetyMeter percentage={isNaN(safetyPercentage) ? 0 : safetyPercentage} />
      </td>
    </tr>
  )
}

export function ResultsTable({ panel }: ResultsTableProps) {
  // Додаємо стан для температури (за замовчуванням -28)
  const [frostTemp, setFrostTemp] = useState(-28)

  const voc = Number(panel.voc) || 0
  const coeff = Number((panel as any).tempCoeff || (panel as any).temp_coeff || 0)
  
  // Рахуємо напругу на основі обраної температури
  const vFrostSingle = voc > 0 
    ? voc * (1 + (coeff / 100) * (frostTemp - 25)) 
    : 0

  return (
    <div className="glass rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-gradient-to-b from-white/5 to-transparent">
      <div className="px-6 py-6 border-b border-white/10 bg-white/5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Gauge className="h-5 w-5 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold tracking-tight text-white">Конфігурація стрінгів</h3>
            </div>
            
            {/* Новий інтерактивний блок вибору температури */}
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground bg-black/20 p-2 pl-3 rounded-xl border border-white/5 w-fit">
              <span>Розрахунок для мінімальної температури:</span>
              <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1 border border-white/10">
                <button 
                  onClick={() => setFrostTemp(prev => prev - 1)} 
                  className="p-1 hover:bg-white/10 rounded-md transition-colors text-white active:scale-90"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono font-bold text-blue-400 w-10 text-center text-base">
                  {frostTemp}°C
                </span>
                <button 
                  onClick={() => setFrostTemp(prev => prev + 1)} 
                  className="p-1 hover:bg-white/10 rounded-md transition-colors text-white active:scale-90"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 p-3 bg-white/5 rounded-xl border border-white/5 backdrop-blur-md h-fit">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <ThermometerSnowflake className="h-5 w-5 text-orange-400" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-muted-foreground leading-none mb-1">Voc при {frostTemp}°C</p>
              <p className="text-xl font-mono font-black text-orange-400 leading-none transition-all">
                {vFrostSingle.toFixed(2)}<span className="text-sm ml-1">V</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5 bg-white/[0.02] text-[10px] font-black text-muted-foreground uppercase tracking-widest">
              <th className="px-6 py-4">Ліміт інвертора</th>
              <th className="px-6 py-4 text-center">Панелей</th>
              <th className="px-6 py-4 text-center">Напруга системи</th>
              <th className="px-6 py-4 min-w-[180px]">Статус</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {inverterLimits.map((limit) => (
              <ResultRow key={limit} limit={limit} vFrostSingle={vFrostSingle} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}