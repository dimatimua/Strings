import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function POST(req: Request) {
  try {
    const { query, action } = await req.json()

    // 1. Швидкий пошук у базі (використовується для підказок при вводі)
    if (action === 'suggest') {
      const { data } = await supabase
        .from('solar_panels')
        .select('*')
        .ilike('model', `%${query}%`)
        .limit(5)
      return NextResponse.json(data || [])
    }

    // 2. Повний пошук (якщо користувач натиснув кнопку "Шукати в інтернеті")
    if (action === 'web') {
      const res = await fetch('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: "sonar",
          messages: [
            { role: "system", content: "Return ONLY JSON: {\"pdf_url\": \"...\", \"models\": [{\"model\": \"...\", \"manufacturer\": \"...\", \"power\": 580, \"voc\": 51.1, \"temp_coeff\": -0.28}]}" },
            { role: "user", content: `Specs for: ${query}` }
          ]
        })
      })

      const aiData = await res.json()
      let content = aiData.choices[0].message.content.trim()
      content = content.replace(/```json/g, "").replace(/```/g, "").trim()
      const parsed = JSON.parse(content)
      
      const panelsToSave = parsed.models.map((p: any) => ({
        model: String(p.model),
        manufacturer: String(p.manufacturer || "Unknown"),
        power: Number(p.power) || 0,
        voc: Number(p.voc) || 0,
        temp_coeff: Number(p.temp_coeff || p.tempCoeff || 0),
        pdf_url: parsed.pdf_url || ""
      }))

      await supabase.from('solar_panels').upsert(panelsToSave, { onConflict: 'model' })
      return NextResponse.json(panelsToSave[0])
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (e) { return NextResponse.json({ error: 'Error' }, { status: 500 }) }
}