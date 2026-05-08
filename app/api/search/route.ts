import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  console.log("=== VISION API ПОЧАВ РОБОТУ ===")
  try {
    // 1. Перевірка ключа
    if (!process.env.OPENAI_API_KEY) {
      console.error("❌ ПОМИЛКА: Ключ OPENAI_API_KEY не знайдено на сервері!")
      return NextResponse.json({ error: 'Відсутній API ключ OpenAI на сервері Vercel' }, { status: 500 })
    }

    // 2. Отримання зображення
    const { image } = await req.json()
    if (!image) {
      console.error("❌ ПОМИЛКА: Сервер не отримав зображення")
      return NextResponse.json({ error: 'Сервер отримав порожній запит' }, { status: 400 })
    }

    console.log(`✅ Зображення отримано успішно. Довжина коду: ${image.length} символів`)
    console.log("⏳ Відправляємо запит до OpenAI...")

    // 3. Запит до ШІ
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Ти експерт з сонячної енергетики. Уважно подивись на це фото наліпки сонячної панелі. Знайди і виведи ТІЛЬКИ точну назву моделі. Не пиши жодних інших слів, тільки саму модель (наприклад: JAM72D30-540/MB).'
              },
              {
                type: 'image_url',
                image_url: { url: image }
              }
            ]
          }
        ],
        max_tokens: 50,
      }),
    })

    const data = await res.json()

    // 4. Перевірка відповіді від OpenAI
    if (!res.ok || data.error) {
      console.error('❌ ПОМИЛКА OpenAI:', data.error)
      return NextResponse.json({ error: `Відмова OpenAI: ${data.error?.message || 'Невідома помилка'}` }, { status: res.status })
    }

    const modelName = data.choices[0].message.content.trim()
    console.log("✅ УСПІХ! Знайдено модель:", modelName)

    return NextResponse.json({ model: modelName })
    
  } catch (e: any) {
    console.error("❌ КРИТИЧНА ПОМИЛКА СЕРВЕРА:", e)
    return NextResponse.json({ error: `Внутрішня помилка сервера: ${e.message}` }, { status: 500 })
  }
}