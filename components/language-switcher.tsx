'use client'

import { useLanguage } from './language-provider'

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()

  return (
    <div className="absolute top-4 right-4 z-50 flex gap-1 bg-white/5 backdrop-blur-md border border-white/10 p-1 rounded-full shadow-lg">
      <button
        onClick={() => setLanguage('uk')}
        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${
          language === 'uk' ? 'bg-orange-500 text-white shadow-md' : 'text-gray-400 hover:text-white'
        }`}
      >
        УКР
      </button>
      <button
        onClick={() => setLanguage('en')}
        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${
          language === 'en' ? 'bg-orange-500 text-white shadow-md' : 'text-gray-400 hover:text-white'
        }`}
      >
        ENG
      </button>
    </div>
  )
}