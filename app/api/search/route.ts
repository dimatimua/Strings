import { NextResponse } from 'next/server'

// МАГІЯ: Переводимо функцію на Edge Network. 
// Вона запускається миттєво і не має цього жорсткого блокування в 15 секунд на очікування!
export const runtime = 'edge';

export async function POST(req: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: 'Відсутній API ключ OpenAI' }, { status: 500 })
    }

    const { image } = await req.json();
    
    if (!image) {
      return NextResponse.json({ error: 'Немає зображення в запиті' }, { status: 400 })
    }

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

    if (!res.ok || data.error) {
      return NextResponse.json({ error: `Відмова OpenAI: ${data.error?.message}` }, { status: res.status })
    }

    const modelName = data.choices[0].message.content.trim()
    return NextResponse.json({ model: modelName })
    
  } catch (e: any) {
    console.error("Помилка Edge:", e)
    return NextResponse.json({ error: `Помилка сервера: ${e.message}` }, { status: 500 })
  }
}