import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const deviceId = searchParams.get('device_id')
    const limit = searchParams.get('limit') || '100'
    const hoursBack = searchParams.get('hours') || '24'

    if (!deviceId) {
      return NextResponse.json(
        { error: 'device_id is required' },
        { status: 400 }
      )
    }

    // Get latest data
    const { data: latestData, error: latestError } = await supabase
      .from('iot_data')
      .select('*')
      .eq('device_id', deviceId)
      .order('recorded_at', { ascending: false })
      .limit(1)
      .single()

    if (latestError && latestError.code !== 'PGRST116') {
      throw latestError
    }

    // Get historical data
    const hoursAgo = new Date(Date.now() - parseInt(hoursBack) * 60 * 60 * 1000)
    const { data: historicalData, error: historicalError } = await supabase
      .from('iot_data')
      .select('*')
      .eq('device_id', deviceId)
      .gte('recorded_at', hoursAgo.toISOString())
      .order('recorded_at', { ascending: true })
      .limit(parseInt(limit))

    if (historicalError) {
      throw historicalError
    }

    return NextResponse.json(
      {
        latest: latestData || null,
        historical: historicalData || [],
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('[v0] IoT fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
