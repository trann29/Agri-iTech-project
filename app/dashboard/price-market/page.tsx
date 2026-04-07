'use client'

import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart, Bar } from 'recharts'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { TrendingDown, TrendingUp, AlertCircle, CheckCircle2, Droplets, Thermometer } from 'lucide-react'
import { 
  getPriceData, 
  mergePriceData, 
  getSupplyDemandData,
  getIoTData,
  generateRecommendations,
  type SupplyDemand,
  type IoTMetrics,
  type Recommendation
} from '@/lib/mockData'

export default function PriceMarketPage() {
  const [selectedCrop, setSelectedCrop] = useState('thanh_long')
  const [selectedLocation, setSelectedLocation] = useState('can_tho')
  const [forecastDays, setForecastDays] = useState(7)
  const [supplyDemand, setSupplyDemand] = useState<SupplyDemand | null>(null)
  const [iotData, setIoTData] = useState<IoTMetrics | null>(null)
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])

  const crops = [
    { id: 'thanh_long', name: 'Thanh long', unit: 'kg' },
    { id: 'sau_rieng', name: 'Sầu riêng', unit: 'quả' },
    { id: 'dua_hau', name: 'Dưa hấu', unit: 'kg' },
  ]

  const locations = [
    { id: 'can_tho', name: 'Cần Thơ' },
    { id: 'binh_thuan', name: 'Bình Thuận' },
    { id: 'tien_giang', name: 'Tiền Giang' },
  ]

  // Load data when crop or location changes
  useEffect(() => {
    const priceData = getPriceData(selectedCrop, selectedLocation)
    const supply = getSupplyDemandData(selectedCrop, selectedLocation)
    const iot = getIoTData(selectedCrop)
    
    setSupplyDemand(supply)
    setIoTData(iot)

    // Generate recommendations
    const currentPrice = priceData.historical[priceData.historical.length - 1].price
    const recs = generateRecommendations(
      crops.find(c => c.id === selectedCrop)?.name || selectedCrop,
      locations.find(l => l.id === selectedLocation)?.name || selectedLocation,
      currentPrice,
      supply,
      iot
    )
    setRecommendations(recs)
  }, [selectedCrop, selectedLocation, crops, locations])

  const priceData = getPriceData(selectedCrop, selectedLocation)
  const unit = crops.find(c => c.id === selectedCrop)?.unit || 'kg'
  
  const currentPrice = priceData.historical[priceData.historical.length - 1].price
  const previousPrice = priceData.historical[priceData.historical.length - 2]?.price || currentPrice
  const priceChange = currentPrice - previousPrice
  const priceChangePercent = ((priceChange / previousPrice) * 100).toFixed(1)

  // Get forecast data
  const forecastData = forecastDays === 7 ? priceData.forecast7d : priceData.forecast30d
  const chartData = mergePriceData(priceData.historical, forecastData).map(p => ({
    date: p.date.split('-').slice(1).join('-'), // Show MM-DD
    price: p.price,
    isForecast: p.isForecast || false,
  }))

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-4xl font-bold mb-2">📊 Dự báo giá nông sản</h2>
        <p className="text-gray-600">
          Theo dõi giá cả, dự báo xu hướng, và nhận khuyến nghị từ AI
        </p>
      </div>

      {/* Crop Selection */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Chọn loại trái cây</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {crops.map((crop) => (
            <button
              key={crop.id}
              onClick={() => setSelectedCrop(crop.id)}
              className={`p-4 rounded-lg border-2 transition transform hover:scale-105 ${
                selectedCrop === crop.id
                  ? 'bg-green-100 border-green-600 shadow-md'
                  : 'bg-white border-gray-200 hover:border-green-400'
              }`}
            >
              <div className="text-4xl mb-2">{crop.icon}</div>
              <p className="font-semibold text-sm">{crop.name}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Location Selection */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Chọn khu vực</h3>
        <div className="flex gap-2 flex-wrap">
          {locations.map((loc) => (
            <button
              key={loc.id}
              onClick={() => setSelectedLocation(loc.id)}
              className={`px-4 py-2 rounded-full border-2 transition ${
                selectedLocation === loc.id
                  ? 'bg-blue-100 border-blue-600 text-blue-900'
                  : 'bg-white border-gray-300 hover:border-blue-400'
              }`}
            >
              📍 {loc.name}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100">
          <p className="text-gray-600 text-sm mb-2">Giá hiện tại</p>
          <p className="text-3xl font-bold text-green-700">{currentPrice.toLocaleString()}</p>
          <p className="text-xs text-gray-500 mt-1">VND/{unit}</p>
          <div className={`flex items-center gap-1 mt-2 text-sm font-semibold ${priceChange >= 0 ? 'text-red-600' : 'text-green-600'}`}>
            {priceChange >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {Math.abs(priceChangePercent)}%
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100">
          <p className="text-gray-600 text-sm mb-2">Dự báo 7 ngày</p>
          <p className="text-3xl font-bold text-blue-700">
            {forecastData[6]?.price.toLocaleString() || '-'}
          </p>
          <p className="text-xs text-gray-500 mt-1">VND/{unit}</p>
          <div className="mt-2">
            <Button 
              size="sm" 
              variant={forecastDays === 7 ? "default" : "outline"}
              onClick={() => setForecastDays(7)}
              className="text-xs"
            >
              7 ngày
            </Button>
            <Button 
              size="sm" 
              variant={forecastDays === 30 ? "default" : "outline"}
              onClick={() => setForecastDays(30)}
              className="text-xs ml-2"
            >
              30 ngày
            </Button>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100">
          <p className="text-gray-600 text-sm mb-2">Cung/Cầu</p>
          <p className="text-3xl font-bold text-orange-700">
            {supplyDemand?.coverage.toFixed(2) || '0.00'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {supplyDemand && supplyDemand.coverage > 1.1 ? '📈 Cung vượt cầu' : supplyDemand && supplyDemand.coverage < 0.9 ? '📉 Cầu vượt cung' : '⚖️ Cân bằng'}
          </p>
          <div className="mt-2 text-xs text-gray-600">
            <div>Cung: {supplyDemand?.supply.toLocaleString()} tấn</div>
            <div>Cầu: {supplyDemand?.demand.toLocaleString()} tấn</div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100">
          <p className="text-gray-600 text-sm mb-2">IoT Sensors</p>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs">💧 Ẩm:</span>
              <span className="font-bold text-purple-700">{iotData?.humidity}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs">🌡️ Nhiệt:</span>
              <span className="font-bold text-purple-700">{iotData?.temperature}°C</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs">📊 pH:</span>
              <span className="font-bold text-purple-700">{iotData?.ph}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Price Chart */}
      <Card className="p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold">📈 Biểu đồ giá lịch sử & dự báo {forecastDays} ngày</h3>
          <p className="text-sm text-gray-500 mt-1">
            {priceData.historical.length} ngày lịch sử + {forecastData.length} ngày dự báo
          </p>
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="date" 
              angle={-45} 
              textAnchor="end" 
              height={80}
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              label={{ value: 'VND', angle: -90, position: 'insideLeft' }}
              tick={{ fontSize: 12 }}
            />
            <Tooltip 
              formatter={(value) => value.toLocaleString()}
              labelFormatter={(label) => `Ngày: ${label}`}
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="price" 
              stroke="#16a34a" 
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              name="Giá"
            />
            {/* Dự báo line */}
            <Line 
              type="monotone" 
              dataKey="price"
              stroke="#6366f1"
              strokeDasharray="5 5"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
              dataKey="price"
              name="Dự báo"
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">🤖 Khuyến nghị từ AI</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec, idx) => (
              <Card 
                key={idx} 
                className={`p-6 border-l-4 ${
                  rec.priority === 'high' 
                    ? 'border-l-red-600 bg-red-50'
                    : rec.priority === 'medium'
                    ? 'border-l-yellow-600 bg-yellow-50'
                    : 'border-l-blue-600 bg-blue-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div>{rec.priority === 'high' ? '⚠️' : rec.priority === 'medium' ? '⚡' : 'ℹ️'}</div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm mb-1">{rec.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">{rec.description}</p>
                    <div className="bg-white px-3 py-2 rounded text-xs font-mono text-gray-700 border border-gray-200">
                      💡 {rec.action}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Detailed IoT & Supply-Demand */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* IoT Detailed */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">🌱 Chỉ số đất Chi tiết</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-3 border-b">
              <span className="flex items-center gap-2">💧 Độ ẩm</span>
              <span className="font-bold text-lg">{iotData?.humidity}%</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b">
              <span className="flex items-center gap-2">🌡️ Nhiệt độ</span>
              <span className="font-bold text-lg">{iotData?.temperature}°C</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b">
              <span className="flex items-center gap-2">📊 pH đất</span>
              <span className="font-bold text-lg">{iotData?.ph}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b">
              <span className="flex items-center gap-2">💛 Đạm (N)</span>
              <span className="font-bold text-lg">{iotData?.nitrogen} mg/kg</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b">
              <span className="flex items-center gap-2">🟡 Kali (K)</span>
              <span className="font-bold text-lg">{iotData?.potassium} mg/kg</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2">⚪ Phốt phát (P)</span>
              <span className="font-bold text-lg">{iotData?.phosphorus} mg/kg</span>
            </div>
          </div>
        </Card>

        {/* Supply-Demand Detailed */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">📊 Cung/Cầu thị trường</h3>
          <div className="space-y-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Lượng cung</p>
              <p className="text-2xl font-bold text-green-700">
                {supplyDemand?.supply.toLocaleString()} tấn/ngày
              </p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Lượng cầu</p>
              <p className="text-2xl font-bold text-blue-700">
                {supplyDemand?.demand.toLocaleString()} tấn/ngày
              </p>
            </div>
            <div className={`p-4 rounded-lg ${supplyDemand && supplyDemand.coverage > 1.1 ? 'bg-red-50' : supplyDemand && supplyDemand.coverage < 0.9 ? 'bg-green-50' : 'bg-yellow-50'}`}>
              <p className="text-sm text-gray-600 mb-1">Tỉ lệ Cung/Cầu</p>
              <p className={`text-2xl font-bold ${supplyDemand && supplyDemand.coverage > 1.1 ? 'text-red-700' : supplyDemand && supplyDemand.coverage < 0.9 ? 'text-green-700' : 'text-yellow-700'}`}>
                {supplyDemand?.coverage.toFixed(2)}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                {supplyDemand && supplyDemand.coverage > 1.1 
                  ? '📈 Cung VƯỢT cầu - Giá có thể giảm' 
                  : supplyDemand && supplyDemand.coverage < 0.9 
                  ? '📉 Cầu VƯỢT cung - Giá có thể tăng'
                  : '⚖️ Cung = Cầu - Giá ổn định'}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
