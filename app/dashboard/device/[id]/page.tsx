'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { Gauge } from '@/components/iot/Gauge'
import { IoTChart } from '@/components/iot/IoTChart'
import { AiRecommendation } from '@/components/iot/AiRecommendation'
import { Card } from '@/components/ui/card'

interface IoTData {
  id: string
  device_id: string
  humidity: number
  temperature: number
  ph: number
  nitrogen: number
  phosphorus: number
  potassium: number
  recorded_at: string
}

interface Device {
  id: string
  device_name: string
  crop_type: string
}

export default function DevicePage() {
  const params = useParams()
  const deviceId = params.id as string
  const [device, setDevice] = useState<Device | null>(null)
  const [latestData, setLatestData] = useState<IoTData | null>(null)
  const [historicalData, setHistoricalData] = useState<IoTData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      // Get device
      const { data: deviceData } = await supabase
        .from('iot_devices')
        .select('*')
        .eq('id', deviceId)
        .single()

      if (deviceData) {
        setDevice(deviceData)
      }

      // Get IoT data
      const { data: iotData } = await supabase
        .from('iot_data')
        .select('*')
        .eq('device_id', deviceId)
        .order('recorded_at', { ascending: false })
        .limit(100)

      if (iotData && iotData.length > 0) {
        setLatestData(iotData[0])
        setHistoricalData(iotData.reverse())
      }

      setLoading(false)
    }

    fetchData()

    // Subscribe to real-time updates
    const channel = supabase
      .channel(`iot_data:device_id=eq.${deviceId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'iot_data' },
        (payload) => {
          const newData = payload.new as IoTData
          setLatestData(newData)
          setHistoricalData((prev) => [...prev, newData].slice(-100))
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [deviceId])

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700 mx-auto mb-4"></div>
        <p>Đang tải dữ liệu...</p>
      </div>
    )
  }

  if (!device || !latestData) {
    return <div className="text-center py-12">Không tìm thấy dữ liệu</div>
  }

  // Format chart data
  const chartData = historicalData.map((d) => ({
    time: new Date(d.recorded_at).toLocaleTimeString('vi-VN'),
    temperature: d.temperature,
    humidity: d.humidity,
    ph: d.ph,
    nitrogen: d.nitrogen,
  }))

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold mb-2">{device.device_name}</h2>
        <p className="text-gray-600">
          Loại trái cây:{' '}
          <span className="font-semibold">
            {device.crop_type === 'thanh_long'
              ? 'Thanh long'
              : device.crop_type === 'sau_rieng'
              ? 'Sầu riêng'
              : device.crop_type === 'dua_hau'
              ? 'Dưa hấu'
              : device.crop_type === 'cam_sanh'
              ? 'Cam sanh'
              : 'Khác'}
          </span>
        </p>
      </div>

      {/* Gauges */}
      <div>
        <h3 className="text-xl font-bold mb-4">Chỉ số hiện tại</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Gauge
            value={latestData.temperature}
            min={15}
            max={35}
            label="Nhiệt độ"
            unit="°C"
            optimal={[25, 30]}
            color="bg-red-500"
          />
          <Gauge
            value={latestData.humidity}
            min={0}
            max={100}
            label="Độ ẩm"
            unit="%"
            optimal={[60, 80]}
            color="bg-blue-500"
          />
          <Gauge
            value={latestData.ph}
            min={4}
            max={8}
            label="pH"
            unit=""
            optimal={[6, 7]}
            color="bg-green-500"
          />
          <Gauge
            value={latestData.nitrogen}
            min={0}
            max={100}
            label="Lượng đạm (N)"
            unit="ppm"
            optimal={[30, 60]}
            color="bg-yellow-500"
          />
        </div>
      </div>

      {/* Charts */}
      <div>
        <h3 className="text-xl font-bold mb-4">Biểu đồ thời gian (24 giờ gần nhất)</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <IoTChart
            data={chartData}
            metric="temperature"
            title="Nhiệt độ theo thời gian"
            color="#ef4444"
          />
          <IoTChart
            data={chartData}
            metric="humidity"
            title="Độ ẩm theo thời gian"
            color="#3b82f6"
          />
          <IoTChart
            data={chartData}
            metric="ph"
            title="pH theo thời gian"
            color="#10b981"
          />
          <IoTChart
            data={chartData}
            metric="nitrogen"
            title="Lượng đạm theo thời gian"
            color="#f59e0b"
          />
        </div>
      </div>

      {/* AI Recommendations */}
      <AiRecommendation
        recommendations={[
          {
            id: '1',
            type: 'crop',
            title: 'Đưa hấu phù hợp với điều kiện đất',
            description: 'Chỉ số pH, độ ẩm và lượng đạm phù hợp để trồng đưa hấu',
            confidence: 0.92,
            actions: ['Duy trì độ ẩm 65-75%', 'Tăng phân đạm thêm 20%'],
          },
          {
            id: '2',
            type: 'warning',
            title: 'Nhiệt độ hơi cao',
            description: 'Nhiệt độ hiện tại (32°C) vượt quá khoảng tối ưu',
            confidence: 0.85,
            actions: ['Tăng tưới nước', 'Che nắng nếu cần thiết'],
          },
        ]}
      />

      {/* Data History Table */}
      <div>
        <h3 className="text-xl font-bold mb-4">Lịch sử dữ liệu</h3>
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">Thời gian</th>
                <th className="px-4 py-2 text-left">Nhiệt độ (°C)</th>
                <th className="px-4 py-2 text-left">Độ ẩm (%)</th>
                <th className="px-4 py-2 text-left">pH</th>
                <th className="px-4 py-2 text-left">N (ppm)</th>
                <th className="px-4 py-2 text-left">P (ppm)</th>
                <th className="px-4 py-2 text-left">K (ppm)</th>
              </tr>
            </thead>
            <tbody>
              {historicalData.slice(-10).map((data) => (
                <tr key={data.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">{new Date(data.recorded_at).toLocaleString('vi-VN')}</td>
                  <td className="px-4 py-2">{data.temperature.toFixed(1)}</td>
                  <td className="px-4 py-2">{data.humidity.toFixed(1)}</td>
                  <td className="px-4 py-2">{data.ph.toFixed(2)}</td>
                  <td className="px-4 py-2">{data.nitrogen.toFixed(1)}</td>
                  <td className="px-4 py-2">{data.phosphorus.toFixed(1)}</td>
                  <td className="px-4 py-2">{data.potassium.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  )
}
