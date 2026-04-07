import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Mock data for price scraping (in production, use real scraper like Cheerio/Puppeteer)
const mockPriceData = {
  can_tho: {
    thanh_long: { price: 15000, trend: 'up', volume: 250 },
    sau_rieng: { price: 35000, trend: 'down', volume: 120 },
    dua_hau: { price: 8000, trend: 'stable', volume: 500 },
    cam_sanh: { price: 12000, trend: 'up', volume: 180 },
  },
  binh_thuan: {
    thanh_long: { price: 16000, trend: 'down', volume: 300 },
    sau_rieng: { price: 38000, trend: 'up', volume: 150 },
    dua_hau: { price: 7500, trend: 'down', volume: 400 },
    cam_sanh: { price: 13000, trend: 'stable', volume: 200 },
  },
  tien_giang: {
    thanh_long: { price: 14000, trend: 'stable', volume: 280 },
    sau_rieng: { price: 33000, trend: 'down', volume: 100 },
    dua_hau: { price: 8500, trend: 'up', volume: 450 },
    cam_sanh: { price: 11500, trend: 'down', volume: 160 },
  },
}

export async function POST(request: NextRequest) {
  try {
    // This endpoint would be called by a scheduled job (Vercel Cron)
    // to scrape prices and store them in the database

    const locations = ['can_tho', 'binh_thuan', 'tien_giang']
    const crops = ['thanh_long', 'sau_rieng', 'dua_hau', 'cam_sanh']

    for (const location of locations) {
      for (const crop of crops) {
        const priceData = mockPriceData[location as keyof typeof mockPriceData]?.[
          crop as keyof (typeof mockPriceData)['can_tho']
        ]

        if (priceData) {
          // Add some randomness to simulate real market data
          const priceVariation = (Math.random() - 0.5) * 2000
          const actualPrice = Math.max(1000, priceData.price + priceVariation)

          await supabase.from('price_data').insert({
            crop_type: crop,
            location: location,
            price: Math.round(actualPrice),
            volume: priceData.volume + Math.floor((Math.random() - 0.5) * 100),
            trend: priceData.trend,
            recorded_date: new Date().toISOString().split('T')[0],
            source: 'mock_data', // In production: 'agro_viet', 'giaxuatkhau', etc
          })
        }
      }
    }

    return NextResponse.json(
      { message: 'Prices scraped and stored successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('[v0] Price scraping error:', error)
    return NextResponse.json(
      { error: 'Failed to scrape prices' },
      { status: 500 }
    )
  }
}

// GET endpoint to fetch latest prices
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const crop = searchParams.get('crop') || 'thanh_long'
    const location = searchParams.get('location') || 'can_tho'
    const days = parseInt(searchParams.get('days') || '30')

    const daysAgo = new Date()
    daysAgo.setDate(daysAgo.getDate() - days)

    const { data, error } = await supabase
      .from('price_data')
      .select('*')
      .eq('crop_type', crop)
      .eq('location', location)
      .gte('recorded_date', daysAgo.toISOString().split('T')[0])
      .order('recorded_date', { ascending: true })

    if (error) {
      throw error
    }

    return NextResponse.json({ prices: data || [] }, { status: 200 })
  } catch (error) {
    console.error('[v0] Price fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch prices' },
      { status: 500 }
    )
  }
}
