import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { image } = await req.json()

    if (!image) {
      return NextResponse.json({ error: 'Немає зображення' }, { status: 400 })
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
                text: 'Ти експерт з сонячної енергетики. Уважно подивись на це фото наліпки (шильдика) сонячної панелі. Знайди і виведи ТІЛЬКИ точну назву моделі (Model / Type). Не пиши жодних інших слів, тільки саму модель (наприклад: JAM72D30-540/MB або LR5-72HPH-540M).'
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

    if (data.error) {
      console.error('API Error:', data.error)
      return NextResponse.json({ error: 'Помилка розпізнавання' }, { status: 500 })
    }

    // Отримуємо чистий текст моделі від ШІ
    const modelName = data.choices[0].message.content.trim()

    return NextResponse.json({ model: modelName })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Помилка сервера' }, { status: 500 })
  }
}