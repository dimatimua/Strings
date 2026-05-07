'use client'

import { Thermometer, Zap, Sun, AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { type SolarPanel, calculateVoltageAtTemp } from '@/lib/solar-panels'

interface SpecsCardProps {
  panel: SolarPanel
}

const FROST_TEMPERATURE = -28

export function SpecsCard({ panel }: SpecsCardProps) {
  const voltageAtFrost = calculateVoltageAtTemp(panel.voc, panel.tempCoeff, FROST_TEMPERATURE)

  return (
    <Card className="glass border-glass-border overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Sun className="h-5 w-5 text-solar-gold" />
          <CardTitle className="text-lg text-foreground">Технічні характеристики</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Модель панелі</p>
          <p className="font-semibold text-foreground">{panel.model}</p>
          <p className="text-xs text-muted-foreground">{panel.manufacturer} • {panel.power}Wp</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1 p-3 rounded-lg bg-secondary/50">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-electric-blue" />
              <p className="text-xs text-muted-foreground">Voc (STC)</p>
            </div>
            <p className="text-2xl font-mono font-bold text-electric-blue">{panel.voc}V</p>
            <p className="text-xs text-muted-foreground">при 25°C</p>
          </div>

          <div className="space-y-1 p-3 rounded-lg bg-secondary/50">
            <div className="flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Темп. коефіцієнт</p>
            </div>
            <p className="text-2xl font-mono font-bold text-foreground">{panel.tempCoeff}%</p>
            <p className="text-xs text-muted-foreground">на °C</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-warning-orange/10 border border-warning-orange/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-warning-orange mt-0.5 animate-pulse-warning" />
            <div className="flex-1">
              <p className="text-sm font-medium text-warning-orange mb-1">
                Розрахунок для морозів ({FROST_TEMPERATURE}°C)
              </p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-mono font-bold text-warning-orange">
                  {voltageAtFrost.toFixed(2)}V
                </p>
                <p className="text-sm text-warning-orange/70">
                  максимальна напруга
                </p>
              </div>
              <p className="text-xs text-muted-foreground mt-2 font-mono">
                V<sub>max</sub> = {panel.voc}V × (1 + ({panel.tempCoeff}/100) × ({FROST_TEMPERATURE} - 25))
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
