'use client'

import { useState, useEffect } from 'react'
import { Gauge, CheckCircle2, AlertTriangle, XCircle, ThermometerSnowflake, Zap, Plus, Minus, Info, Settings2 } from 'lucide-react'
import { type SolarPanel } from '@/lib/solar-panels'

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

export function ResultsTable({ panel }: ResultsTableProps) {
  // Стан для температури та ліміту інвертора
  const [frostTemp, setFrostTemp] = useState(-28)
  const [inverterLimit, setInverterLimit] = useState(100)
  const [panelCount, setPanelCount] = useState(0)

  const voc = Number(panel.voc) || 0
  const coeff = Number((panel as any).tempCoeff || (panel as any).temp_coeff || 0)
  
  // Розрахунок Voc для однієї панелі при обраній температурі
  const vFrostSingle = voc > 0 
    ? voc * (1 + (coeff / 100) * (frostTemp - 25)) 
    : 0

  // Автоматичний розрахунок оптимальної кількості при зміні параметрів
  useEffect(() => {
    if (vFrostSingle > 0) {
      setPanelCount(Math.floor(inverterLimit / vFrostSingle))
    }
  }, [vFrostSingle, inverterLimit])

  const stringVoltage = panelCount * vFrostSingle
  const safetyPercentage = inverterLimit > 0 ? (stringVoltage / inverterLimit) * 100 : 0

  return (
    <div className="glass rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-gradient-to-b from-white/5 to-transparent">
      <div className="px-6 py-8 border-b border-white/10 bg-white/5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Блок налаштувань (Температура та Ліміт) */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <Settings2 className="h-5 w-5 text-blue-400" />
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Налаштування системи</h3>
            </div>

            <div className="space-y-4">
              {/* Керування температурою */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Мінімальна температура (°C)</label>
                <div className="flex items-center gap-3 bg-black/20 p-2 rounded-xl border border-white/5 w-fit">
                  <button onClick={() => setFrostTemp(prev => prev - 1)} className="p-2 hover:bg-white/10 rounded-lg text-white transition-all active:scale-90"><Minus className="h-4 w-4" /></button>
                  <span className="font-mono font-bold text-blue-400 w-12 text-center text-xl">{frostTemp}</span>
                  <button onClick={() => setFrostTemp(prev => prev + 1)} className="p-2 hover:bg-white/10 rounded-lg text-white transition-all active:scale-90"><Plus className="h-4 w-4" /></button>
                </div>
              </div>

              {/* Керування лімітом інвертора */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Макс. напруга інвертора (V)</label>
                <div className="flex items-center gap-3 bg-black/20 p-2 rounded-xl border border-white/5 w-fit">
                  <button onClick={() => setInverterLimit(prev => Math.max(0, prev - 10))} className="p-2 hover:bg-white/10 rounded-lg text-white transition-all active:scale-90"><Minus className="h-4 w-4" /></button>
                  <input 
                    type="number" 
                    value={inverterLimit} 
                    onChange={(e) => setInverterLimit(Number(e.target.value))}
                    className="bg-transparent font-mono font-bold text-blue-400 w-20 text-center text-xl focus:outline-none border-b border-blue-400/30"
                  />
                  <button onClick={() => setInverterLimit(prev => prev + 10)} className="p-2 hover:bg-white/10 rounded-lg text-white transition-all active:scale-90"><Plus className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          </div>

          {/* Результат Voc однієї панелі */}
          <div className="flex flex-col justify-end items-end gap-4">
            <div className="flex items-center gap-4 p-5 bg-orange-500/5 rounded-2xl border border-orange-500/20 backdrop-blur-md w-full md:w-64">
              <div className="p-3 bg-orange-500/20 rounded-xl">
                <ThermometerSnowflake className="h-6 w-6 text-orange-400" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground leading-none mb-1.5">Voc при {frostTemp}°C</p>
                <p className="text-2xl font-mono font-black text-orange-400 leading-none">
                  {vFrostSingle.toFixed(2)}<span className="text-sm ml-1">V</span>
                </p>
              </div>
            </div>
            <div className="text-[10px] text-muted-foreground italic text-right max-w-[240px]">
              * Напруга розрахована з урахуванням температурного коефіцієнта для безпеки обладнання.
            </div>
          </div>
        </div>
      </div>

      {/* Результативна таблиця */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 bg-white/[0.02] text-[10px] font-black text-muted-foreground uppercase tracking-widest">
              <th className="px-8 py-5">Конфігурація</th>
              <th className="px-8 py-5 text-center">Кількість панелей</th>
              <th className="px-8 py-5 text-center">Напруга стрінга</th>
              <th className="px-8 py-5 min-w-[200px]">Статус безпеки</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            <tr className="group hover:bg-white/[0.03] transition-all duration-300">
              <td className="px-8 py-8">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <Zap className="h-5 w-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-mono font-bold text-blue-400 text-lg leading-none">{inverterLimit}V</p>
                    <p className="text-[10px] text-muted-foreground uppercase mt-1 tracking-wider">DC Limit</p>
                  </div>
                </div>
              </td>
              <td className="px-8 py-8 text-center">
                <div className="flex items-center justify-center gap-3">
                  <button onClick={() => setPanelCount(prev => Math.max(0, prev - 1))} disabled={panelCount <= 0} className="p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-muted-foreground hover:text-white transition-all active:scale-90"><Minus className="h-4 w-4" /></button>
                  <span className="inline-flex min-w-[60px] justify-center py-2 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 font-mono font-black text-2xl shadow-inner">
                    {panelCount}
                  </span>
                  <button onClick={() => setPanelCount(prev => prev + 1)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-muted-foreground hover:text-white transition-all active:scale-90"><Plus className="h-4 w-4" /></button>
                </div>
              </td>
              <td className="px-8 py-8 text-center">
                <p className="font-mono text-emerald-400 font-black text-2xl">
                  {stringVoltage > 0 ? stringVoltage.toFixed(1) : "0.0"}<span className="text-sm ml-1 opacity-70">V</span>
                </p>
                <p className="text-[10px] text-muted-foreground uppercase mt-1 tracking-wider">Total String</p>
              </td>
              <td className="px-8 py-8">
                <SafetyMeter percentage={isNaN(safetyPercentage) ? 0 : safetyPercentage} />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}