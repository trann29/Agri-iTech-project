import { generateText } from 'ai'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      soil_data,
      crop_type,
      region,
    } = body

    if (!soil_data || !crop_type) {
      return NextResponse.json(
        { error: 'soil_data and crop_type are required' },
        { status: 400 }
      )
    }

    const prompt = `Bạn là một chuyên gia nông nghiệp AI cho miền Tây Việt Nam.

Dữ liệu đất hiện tại:
- Nhiệt độ: ${soil_data.temperature}°C
- Độ ẩm: ${soil_data.humidity}%
- pH: ${soil_data.ph}
- Lượng đạm (N): ${soil_data.nitrogen} ppm
- Lượng phốt phát (P): ${soil_data.phosphorus} ppm
- Lượng kali (K): ${soil_data.potassium} ppm

Loại trái cây cần trồng: ${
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
Khu vực: ${region || 'Cần Thơ'}

Hãy phân tích dữ liệu đất này và cung cấp:
1. Đánh giá tính phù hợp của điều kiện đất (0-100%)
2. Các khuyến nghị cụ thể để cải thiện đất (nếu cần)
3. Cảnh báo về các chỉ số bất thường
4. Các hành động cần thực hiện ngay

Trả lời bằng Tiếng Việt và dưới dạng JSON với cấu trúc:
{
  "suitability": <số từ 0-100>,
  "recommendations": [
    { "title": "...", "description": "...", "priority": "high|medium|low" }
  ],
  "warnings": [
    { "title": "...", "description": "..." }
  ],
  "actions": ["...", "..."]
}
`

    // Use Groq for faster response
    const result = await generateText({
      model: 'groq/mixtral-8x7b-32768',
      prompt,
      temperature: 0.7,
      maxTokens: 1000,
    })

    // Parse JSON from response
    let recommendations
    try {
      const jsonMatch = result.text.match(/\{[\s\S]*\}/)
      recommendations = jsonMatch ? JSON.parse(jsonMatch[0]) : {}
    } catch (parseError) {
      console.error('[v0] JSON parse error:', parseError)
      recommendations = {
        suitability: 70,
        recommendations: [
          {
            title: 'Phân tích AI',
            description: result.text,
            priority: 'medium',
          },
        ],
      }
    }

    return NextResponse.json(recommendations, { status: 200 })
  } catch (error) {
    console.error('[v0] Crop analysis error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze crop' },
      { status: 500 }
    )
  }
}
