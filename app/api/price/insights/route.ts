import { generateText } from 'ai'
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { crop_type, location } = body

    if (!crop_type || !location) {
      return NextResponse.json(
        { error: 'crop_type and location are required' },
        { status: 400 }
      )
    }

    // Get recent price data
    const { data: recentPrices } = await supabase
      .from('price_data')
      .select('*')
      .eq('crop_type', crop_type)
      .eq('location', location)
      .order('recorded_date', { ascending: false })
      .limit(10)

    if (!recentPrices || recentPrices.length === 0) {
      return NextResponse.json(
        { error: 'No price data available' },
        { status: 404 }
      )
    }

    // Get forecast data
    const { data: forecast } = await supabase
      .from('price_forecast')
      .select('*')
      .eq('crop_type', crop_type)
      .eq('location', location)
      .order('forecast_date', { ascending: false })
      .limit(1)
      .single()

    // Format data for analysis
    const priceInfo = recentPrices
      .map((p) => `${p.recorded_date}: ${p.price} VND (${p.trend})`)
      .join(', ')

    const prompt = `Bạn là chuyên gia phân tích rủi ro giá nông sản.

Dữ liệu giá gần đây: ${priceInfo}

${forecast ? `Dự báo giá: ${forecast.predicted_price} VND` : ''}

Nông sản: ${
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

Hãy phân tích:
1. Tại sao giá có xu hướng này (yếu tố cung cầu, mùa vụ, thị trường)
2. Cảnh báo về dư cung hoặc thiếu hụt
3. Rủi ro "ép giá" và cách tránh
4. Khuyến nghị thời điểm thu hoạch/bán

Trả lời bằng Tiếng Việt, dưới dạng JSON:
{
  "price_trend_reason": "...",
  "supply_demand_analysis": "...",
  "risk_alerts": [
    { "type": "oversupply|price_drop|market_risk", "description": "...", "severity": "low|medium|high" }
  ],
  "sell_timing_recommendation": "...",
  "avoid_tactics": ["...", "..."],
  "market_opportunities": ["...", "..."]
}
`

    const result = await generateText({
      model: 'groq/mixtral-8x7b-32768',
      prompt,
      temperature: 0.6,
      maxTokens: 1200,
    })

    // Parse JSON
    let insights
    try {
      const jsonMatch = result.text.match(/\{[\s\S]*\}/)
      insights = jsonMatch ? JSON.parse(jsonMatch[0]) : {}
    } catch (parseError) {
      console.error('[v0] Insights JSON parse error:', parseError)
      insights = {
        price_trend_reason: result.text,
        risk_alerts: [
          {
            type: 'market_risk',
            description: 'Cần xem xét kỹ trước khi quyết định bán',
            severity: 'medium',
          },
        ],
      }
    }

    // Store insights if risk level is high
    if (insights.risk_alerts?.some((r: any) => r.severity === 'high')) {
      await supabase.from('ai_recommendations').insert({
        type: 'price_alert',
        crop_type,
        location,
        title: 'Cảnh báo giá cao',
        description: JSON.stringify(insights),
        confidence: 0.85,
      })
    }

    return NextResponse.json(insights, { status: 200 })
  } catch (error) {
    console.error('[v0] Price insight error:', error)
    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    )
  }
}
