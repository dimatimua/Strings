'use client'

import { useEffect } from 'react'

export function PwaRegister() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((reg) => console.log('PWA Service Worker запущено!', reg.scope))
        .catch((err) => console.error('Помилка реєстрації PWA:', err))
    }
  }, [])
  return null
}