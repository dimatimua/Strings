'use client'

import { useState, useRef } from 'react'

export default function ScannerPage() {
  const [logs, setLogs] = useState<string[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`])
  }

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLogs([]); // Очищаємо екран перед новим тестом
    addLog(`📁 Обрано файл: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`);
    setIsAnalyzing(true);

    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = async () => {
          addLog(`📐 Оригінальний розмір: ${img.width}x${img.height}`);

          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800; // Стискаємо до 800 пікселів
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = scaleSize < 1 ? MAX_WIDTH : img.width;
          canvas.height = scaleSize < 1 ? img.height * scaleSize : img.height;

          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);

          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6);
          addLog(`🗜️ Стиснуто до: ${canvas.width}x${canvas.height}. Розмір коду: ${(compressedBase64.length / 1024).toFixed(2)} KB`);

          addLog('🚀 Відправляємо запит на сервер Vercel (/api/vision)...');
          const startTime = Date.now();

          try {
            const res = await fetch('/api/vision', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ image: compressedBase64 })
            });

            const fetchDuration = ((Date.now() - startTime) / 1000).toFixed(2);
            addLog(`⏱️ Vercel відповів за ${fetchDuration} секунд. HTTP Статус: ${res.status}`);

            const responseText = await res.text();
            
            try {
              const data = JSON.parse(responseText);
              if (res.ok && data.model) {
                addLog(`✅ УСПІХ! ШІ думав ${data.duration} сек. Знайдено модель: ${data.model}`);
              } else {
                addLog(`❌ ПОМИЛКА ШІ: ${JSON.stringify(data.error)}`);
              }
            } catch (e) {
               addLog(`❌ КРИТИЧНА ПОМИЛКА: Сервер повернув не JSON. Текст: ${responseText.substring(0, 100)}...`);
            }

          } catch (networkErr: any) {
            addLog(`❌ ПОМИЛКА МЕРЕЖІ (Можливо таймаут браузера): ${networkErr.message}`);
          } finally {
            setIsAnalyzing(false);
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      addLog(`❌ ПОМИЛКА ОБРОБКИ ФАЙЛУ: ${err.message}`);
      setIsAnalyzing(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-green-400 p-6 font-mono text-xs md:text-sm">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl text-orange-500 mb-6 font-bold">🧪 ШІ-Сканер (Лабораторія)</h1>
        
        <input type="file" accept="image/*" onChange={handleImage} ref={fileInputRef} className="hidden" />
        
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isAnalyzing}
          className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-4 rounded-xl disabled:opacity-50 w-full md:w-auto font-bold mb-8 transition-all"
        >
          {isAnalyzing ? '⏳ Йде аналіз...' : '📸 Зробити фото шильдика'}
        </button>

        <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700/50 h-[60vh] overflow-y-auto">
          <h2 className="text-gray-500 mb-4 border-b border-gray-800 pb-2">Системні логи:</h2>
          <div className="space-y-2">
            {logs.map((l, i) => (
              <div key={i} className={l.includes('❌') ? 'text-red-400' : l.includes('✅') ? 'text-green-300 font-bold' : 'text-gray-300'}>
                {l}
              </div>
            ))}
            {logs.length === 0 && <div className="text-gray-600 italic">Чекаю на фото...</div>}
          </div>
        </div>
      </div>
    </div>
  )
}