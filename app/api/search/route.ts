import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

const smartQueryFormat = (text: string) => {
  const map: Record<string, string> = { 
    'М': 'M', 'м': 'm', 'А': 'A', 'а': 'a', 'В': 'B', 'в': 'b', 
    'С': 'C', 'с': 'c', 'Е': 'E', 'е': 'e', 'О': 'O', 'о': 'o', 
    'Р': 'P', 'р': 'p', 'Х': 'X', 'х': 'x', 'І': 'I', 'і': 'i', 'Т': 'T', 'т': 't'
  };
  let normalized = text.split('').map(c => map[c] || c).join('');
  normalized = normalized.replace(/([0-9])([a-zA-Z])/g, '$1%$2').replace(/([a-zA-Z])([0-9])/g, '$1%$2');
  normalized = normalized.replace(/[- ]/g, '%');
  return normalized;
}

export async function POST(req: Request) {
  try {
    const { query, action } = await req.json()

    if (action === 'suggest') {
      const formattedQuery = smartQueryFormat(query)
      const { data, error } = await supabase
        .from('solar_panels')
        .select('*')
        .or(`model.ilike.%${formattedQuery}%,manufacturer.ilike.%${formattedQuery}%`)
        .limit(15)
      
      // Якщо база даних зайнята, просто повертаємо порожній список (без помилок)
      if (error) return NextResponse.json([])
      return NextResponse.json(data || [])
    }

    if (action === 'web') {
      const res = await fetch('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: "sonar",
          messages: [
            { role: "system", content: "Return ONLY JSON: {\"pdf_url\": \"...\", \"models\": [{\"model\": \"...\", \"manufacturer\": \"...\", \"power\": 580, \"voc\": 51.1, \"temp_coeff\": -0.28}]}" },
            { role: "user", content: `Specs for solar panel: ${query}` }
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
  } catch (e) { 
    // Головний запобіжник: замість того, щоб ламати сайт, просто повертаємо []
    return NextResponse.json([], { status: 200 }) 
  }
}