import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const startTime = Date.now();
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: 'Відсутній ключ OpenAI' }, { status: 500 })
    }

    const { image } = await req.json();
    if (!image) return NextResponse.json({ error: 'Немає зображення' }, { status: 400 })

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
              { type: 'text', text: 'Ти експерт з сонячної енергетики. Уважно подивись на це фото наліпки сонячної панелі. Знайди і виведи ТІЛЬКИ точну назву моделі. Не пиши жодних інших слів, тільки саму модель (наприклад: JAM72D30-540/MB).' },
              { type: 'image_url', image_url: { url: image } }
            ]
          }
        ],
        max_tokens: 50,
      }),
    })

    const data = await res.json()
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    if (!res.ok || data.error) {
      return NextResponse.json({ error: data.error, duration }, { status: res.status })
    }

    const modelName = data.choices[0].message.content.trim()
    return NextResponse.json({ model: modelName, duration, raw: data })

  } catch (e: any) {
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    return NextResponse.json({ error: e.message, duration }, { status: 500 })
  }
}