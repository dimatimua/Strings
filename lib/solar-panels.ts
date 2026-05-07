export interface SolarPanel {
  id: string
  model: string
  manufacturer: string
  voc: number // Open circuit voltage at STC (V)
  tempCoeff: number // Temperature coefficient (%/°C)
  power: number // Watt peak
  pdf_url?: string; // <--- ДОДАЙ ОЦЕЙ РЯДОК
}

export const solarPanels: SolarPanel[] = [
  {
    id: '1',
    model: 'JA Solar JAM72S30-545/MR',
    manufacturer: 'JA Solar',
    voc: 49.62,
    tempCoeff: -0.28,
    power: 545,
  },
  {
    id: '2',
    model: 'LONGi Hi-MO 6 LR5-72HPH-555M',
    manufacturer: 'LONGi',
    voc: 51.3,
    tempCoeff: -0.26,
    power: 555,
  },
  {
    id: '3',
    model: 'Trina Solar Vertex S+ TSM-440NEG9R.28',
    manufacturer: 'Trina Solar',
    voc: 38.6,
    tempCoeff: -0.26,
    power: 440,
  },
  {
    id: '4',
    model: 'Canadian Solar HiKu6 CS6R-420H-AG',
    manufacturer: 'Canadian Solar',
    voc: 38.1,
    tempCoeff: -0.27,
    power: 420,
  },
  {
    id: '5',
    model: 'Jinko Solar Tiger Neo N-type JKM580N-72HL4-V',
    manufacturer: 'Jinko Solar',
    voc: 53.36,
    tempCoeff: -0.26,
    power: 580,
  },
  {
    id: '6',
    model: 'Risen Energy RSM144-7-450M',
    manufacturer: 'Risen Energy',
    voc: 49.4,
    tempCoeff: -0.28,
    power: 450,
  },
  {
    id: '7',
    model: 'Q CELLS Q.PEAK DUO ML-G10+ 405',
    manufacturer: 'Q CELLS',
    voc: 37.24,
    tempCoeff: -0.27,
    power: 405,
  },
  {
    id: '8',
    model: 'SunPower Maxeon 6 AC 440',
    manufacturer: 'SunPower',
    voc: 52.2,
    tempCoeff: -0.24,
    power: 440,
  },
  {
    id: '9',
    model: 'REC Alpha Pure RX 480',
    manufacturer: 'REC',
    voc: 46.2,
    tempCoeff: -0.24,
    power: 480,
  },
  {
    id: '10',
    model: 'Yingli Solar PANDA 3.0 PRO 550',
    manufacturer: 'Yingli',
    voc: 50.8,
    tempCoeff: -0.29,
    power: 550,
  },
  {
    id: '11',
    model: 'First Solar Series 7 FS-7460A',
    manufacturer: 'First Solar',
    voc: 229.8,
    tempCoeff: -0.28,
    power: 460,
  },
  {
    id: '12',
    model: 'Astronergy CHSM60M-HC 380',
    manufacturer: 'Astronergy',
    voc: 41.85,
    tempCoeff: -0.27,
    power: 380,
  },
]

export const inverterLimits = [500, 600, 800, 1000, 1100]

export function calculateVoltageAtTemp(voc: number, tempCoeff: number, temperature: number): number {
  // V_max = V_oc × (1 + (Coeff / 100) × (T - 25))
  return voc * (1 + (tempCoeff / 100) * (temperature - 25))
}

export function calculateMaxPanels(voltageAtTemp: number, inverterLimit: number): number {
  return Math.floor(inverterLimit / voltageAtTemp)
}

export function calculateSafetyPercentage(panels: number, voltageAtTemp: number, inverterLimit: number): number {
  const stringVoltage = panels * voltageAtTemp
  return (stringVoltage / inverterLimit) * 100
}
