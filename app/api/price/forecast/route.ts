import { generateText } from 'ai'
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { crop_type, location, days_ahead = 7 } = body

    if (!crop_type || !location) {
      return NextResponse.json(
        { error: 'crop_type and location are required' },
        { status: 400 }
      )
    }

    // Get historical price data
    const { data: priceHistory } = await supabase
      .from('price_data')
      .select('*')
      .eq('crop_type', crop_type)
      .eq('location', location)
      .order('recorded_date', { ascending: false })
      .limit(30)

    if (!priceHistory || priceHistory.length === 0) {
      return NextResponse.json(
        { error: 'No historical price data available' },
        { status: 404 }
      )
    }

    // Format price history for AI analysis
    const priceData = priceHistory
      .reverse()
      .map(
        (p) =>
          `${p.recorded_date}: ${p.price} VND/kg (Khối lượng: ${p.volume}kg, Xu hướng: ${p.trend})`
      )
      .join('\n')

    const prompt = `Bạn là một chuyên gia phân tích giá nông sản miền Tây Việt Nam.

Lịch sử giá ngày (30 ngày gần nhất):
${priceData}

Loại nông sản: ${
      crop_type === 'thanh_long'
        ? 'Thanh long'
        : crop_type === 'sau_rieng'
        ? 'Sầu riêng'
        : crop_type === 'dua_hau'
        ? 'Dưa hấu'
        : crop_type === 'cam_sanh'
        ? 'Cam sanh'
        : 'Khác'
    }
Khu vực: ${location}
Dự báo cho: ${days_ahead} ngày tới

Hãy phân tích xu hướng giá và dự báo giá cho ${days_ahead} ngày tới.

Trả lời bằng Tiếng Việt và dưới dạng JSON:
{
  "current_price": <giá hiện tại>,
  "forecast": [
    { "day": 1, "predicted_price": <giá dự báo>, "confidence": <0-100> },
    ...
  ],
  "trend_analysis": "...",
  "risk_level": "low|medium|high",
  "recommendation": "...",
  "market_insights": [
    { "title": "...", "description": "..." }
  ]
}
`

    const result = await generateText({
      model: 'groq/mixtral-8x7b-32768',
      prompt,
      temperature: 0.5,
      maxTokens: 1500,
    })

    // Parse JSON from response
    let forecast
    try {
      const jsonMatch = result.text.match(/\{[\s\S]*\}/)
      forecast = jsonMatch ? JSON.parse(jsonMatch[0]) : {}
    } catch (parseError) {
      console.error('[v0] Forecast JSON parse error:', parseError)
      forecast = {
        current_price: priceHistory[0].price,
        trend_analysis: result.text,
        recommendation: 'Tham khảo dữ liệu lịch sử để quyết định',
      }
    }

    // Store forecast in database
    const { error: insertError } = await supabase.from('price_forecast').insert({
      crop_type,
      location,
      forecast_date: new Date().toISOString(),
      predicted_price: forecast.current_price,
      forecast_data: forecast,
      confidence: forecast.forecast?.[0]?.confidence || 0,
    })

    if (insertError) {
      console.error('[v0] Error storing forecast:', insertError)
    }

    return NextResponse.json(forecast, { status: 200 })
  } catch (error) {
    console.error('[v0] Price forecast error:', error)
    return NextResponse.json(
      { error: 'Failed to generate forecast' },
      { status: 500 }
    )
  }
}
