import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { device_id, device_key, humidity, temperature, ph, nitrogen, phosphorus, potassium } = body

    // Validate device_key (simple authentication for IoT)
    if (!device_key || device_key !== process.env.IOT_DEVICE_KEY) {
      return NextResponse.json(
        { error: 'Invalid device key' },
        { status: 401 }
      )
    }

    // Validate device exists
    const { data: device, error: deviceError } = await supabase
      .from('iot_devices')
      .select('id, user_id')
      .eq('device_id', device_id)
      .single()

    if (deviceError || !device) {
      return NextResponse.json(
        { error: 'Device not found' },
        { status: 404 }
      )
    }

    // Insert IoT data
    const { error: insertError } = await supabase
      .from('iot_data')
      .insert({
        device_id: device.id,
        humidity: humidity || null,
        temperature: temperature || null,
        ph: ph || null,
        nitrogen: nitrogen || null,
        phosphorus: phosphorus || null,
        potassium: potassium || null,
        recorded_at: new Date().toISOString(),
      })

    if (insertError) {
      return NextResponse.json(
        { error: 'Failed to insert data' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { message: 'Data received successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('[v0] IoT data error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
