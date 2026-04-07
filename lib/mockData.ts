// Mock data for agricultural price forecasting
import { subDays, format } from 'date-fns'

export interface PricePoint {
  date: string
  price: number
  volume: number
  trend: 'up' | 'down' | 'stable'
}

export interface ForecastPoint extends PricePoint {
  isForecast?: boolean
}

export interface SupplyDemand {
  supply: number
  demand: number
  coverage: number // tỉ lệ cung / cầu
}

export interface IoTMetrics {
  humidity: number // độ ẩm %
  temperature: number // nhiệt độ C
  ph: number // pH
  nitrogen: number // Đạm mg/kg
  potassium: number // Kali mg/kg
  phosphorus: number // Phốt phát mg/kg
  lastUpdated: string
}

export interface Recommendation {
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  action: string
}

// Generate mock historical price data (30 days)
function generateHistoricalPrices(
  basePrice: number,
  volatility: number = 0.05,
  days: number = 30
): PricePoint[] {
  const data: PricePoint[] = []
  let currentPrice = basePrice

  for (let i = days - 1; i >= 0; i--) {
    const change = (Math.random() - 0.5) * basePrice * volatility
    currentPrice = Math.max(currentPrice + change, basePrice * 0.8)

    data.push({
      date: format(subDays(new Date(), i), 'yyyy-MM-dd'),
      price: Math.round(currentPrice),
      volume: Math.round(Math.random() * 500 + 200), // 200-700 tấn
      trend: Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable',
    })
  }

  return data
}

// Generate forecast for next 7-30 days
function generateForecast(
  lastHistorcalPrice: number,
  days: number = 7,
  trend: 'up' | 'down' | 'stable' = 'stable'
): ForecastPoint[] {
  const forecast: ForecastPoint[] = []
  let currentPrice = lastHistorcalPrice
  const trendMultiplier = trend === 'up' ? 1.02 : trend === 'down' ? 0.98 : 1.0

  for (let i = 1; i <= days; i++) {
    const randomChange = (Math.random() - 0.5) * lastHistorcalPrice * 0.03
    currentPrice = Math.max(
      Math.round(currentPrice * trendMultiplier + randomChange),
      lastHistorcalPrice * 0.85
    )

    forecast.push({
      date: format(new Date(Date.now() + i * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
      price: currentPrice,
      volume: Math.round(Math.random() * 400 + 150),
      trend: 'stable',
      isForecast: true,
    })
  }

  return forecast
}

// Mock data by crop type and location
const priceData: Record<string, Record<string, number>> = {
  thanh_long: {
    can_tho: 15000,
    binh_thuan: 16000,
    tien_giang: 14500,
  },
  sau_rieng: {
    can_tho: 85000,
    binh_thuan: 90000,
    tien_giang: 80000,
  },
  dua_hau: {
    can_tho: 12000,
    binh_thuan: 11500,
    tien_giang: 13000,
  },
}

const supplyDemandData: Record<string, Record<string, SupplyDemand>> = {
  thanh_long: {
    can_tho: { supply: 5000, demand: 4000, coverage: 1.25 },
    binh_thuan: { supply: 12000, demand: 8000, coverage: 1.5 },
    tien_giang: { supply: 3000, demand: 3500, coverage: 0.86 },
  },
  sau_rieng: {
    can_tho: { supply: 2000, demand: 3500, coverage: 0.57 },
    binh_thuan: { supply: 8000, demand: 5000, coverage: 1.6 },
    tien_giang: { supply: 1500, demand: 2000, coverage: 0.75 },
  },
  dua_hau: {
    can_tho: { supply: 8000, demand: 6000, coverage: 1.33 },
    binh_thuan: { supply: 4000, demand: 5500, coverage: 0.73 },
    tien_giang: { supply: 6000, demand: 5000, coverage: 1.2 },
  },
}

export const mockPriceData = {
  // Thanh long
  thanh_long_can_tho: {
    historical: generateHistoricalPrices(15000),
    forecast7d: generateForecast(15000, 7, 'stable'),
    forecast30d: generateForecast(15000, 30, 'up'),
  },
  thanh_long_binh_thuan: {
    historical: generateHistoricalPrices(16000),
    forecast7d: generateForecast(16000, 7, 'down'),
    forecast30d: generateForecast(16000, 30, 'down'),
  },
  thanh_long_tien_giang: {
    historical: generateHistoricalPrices(14500),
    forecast7d: generateForecast(14500, 7, 'stable'),
    forecast30d: generateForecast(14500, 30, 'up'),
  },

  // Sầu riêng
  sau_rieng_can_tho: {
    historical: generateHistoricalPrices(85000),
    forecast7d: generateForecast(85000, 7, 'up'),
    forecast30d: generateForecast(85000, 30, 'up'),
  },
  sau_rieng_binh_thuan: {
    historical: generateHistoricalPrices(90000),
    forecast7d: generateForecast(90000, 7, 'stable'),
    forecast30d: generateForecast(90000, 30, 'down'),
  },
  sau_rieng_tien_giang: {
    historical: generateHistoricalPrices(80000),
    forecast7d: generateForecast(80000, 7, 'down'),
    forecast30d: generateForecast(80000, 30, 'stable'),
  },

  // Dưa hấu
  dua_hau_can_tho: {
    historical: generateHistoricalPrices(12000),
    forecast7d: generateForecast(12000, 7, 'stable'),
    forecast30d: generateForecast(12000, 30, 'stable'),
  },
  dua_hau_binh_thuan: {
    historical: generateHistoricalPrices(11500),
    forecast7d: generateForecast(11500, 7, 'down'),
    forecast30d: generateForecast(11500, 30, 'down'),
  },
  dua_hau_tien_giang: {
    historical: generateHistoricalPrices(13000),
    forecast7d: generateForecast(13000, 7, 'up'),
    forecast30d: generateForecast(13000, 30, 'stable'),
  },
}

// IoT Sensor Mock Data
export const mockIoTData: Record<string, IoTMetrics> = {
  thanh_long: {
    humidity: 68,
    temperature: 26.5,
    ph: 6.8,
    nitrogen: 150,
    potassium: 200,
    phosphorus: 80,
    lastUpdated: new Date().toISOString(),
  },
  sau_rieng: {
    humidity: 75,
    temperature: 27.2,
    ph: 6.5,
    nitrogen: 180,
    potassium: 220,
    phosphorus: 95,
    lastUpdated: new Date().toISOString(),
  },
  dua_hau: {
    humidity: 65,
    temperature: 28.0,
    ph: 7.0,
    nitrogen: 140,
    potassium: 190,
    phosphorus: 75,
    lastUpdated: new Date().toISOString(),
  },
}

// AI Recommendations
export const generateRecommendations = (
  crop: string,
  location: string,
  price: number,
  supplyDemand: SupplyDemand,
  iotData: IoTMetrics
): Recommendation[] => {
  const recommendations: Recommendation[] = []

  // Price-based recommendations
  if (price > 20000) {
    recommendations.push({
      title: 'Có cơ hội bán ngay',
      description: `Giá ${crop} ở ${location} hiện tương đối cao (${price.toLocaleString()} VND). Nên bán trước khi giá xuống.`,
      priority: 'high',
      action: 'Chuẩn bị hàng để bán trong 3-5 ngày tới',
    })
  } else if (price < 12000) {
    recommendations.push({
      title: 'Phai đợi để bán',
      description: `Giá ${crop} ở ${location} hiện thấp (${price.toLocaleString()} VND). Nên giữ hàng và đợi giá tăng.`,
      priority: 'high',
      action: 'Lưu trữ tốt và chờ tín hiệu bán tốt hơn',
    })
  }

  // Supply-demand based recommendations
  if (supplyDemand.coverage > 1.3) {
    recommendations.push({
      title: 'Cung vượt cầu đáng kể',
      description: `Supply/Demand ratio: ${supplyDemand.coverage.toFixed(2)}. Cung cao hơn cầu ${((supplyDemand.coverage - 1) * 100).toFixed(0)}%.`,
      priority: 'high',
      action: 'Dự kiến giá còn có thể giảm - cân nhắc bán trước khi mất giá thêm',
    })
  } else if (supplyDemand.coverage < 0.9) {
    recommendations.push({
      title: 'Cầu vượt cung',
      description: `Supply/Demand ratio: ${supplyDemand.coverage.toFixed(2)}. Cầu cao hơn cung ${((1 - supplyDemand.coverage) * 100).toFixed(0)}%.`,
      priority: 'high',
      action: 'Giá có khả năng tăng - có thể giữ hàng để bán cao hơn',
    })
  }

  // IoT-based recommendations
  if (iotData.humidity < 60) {
    recommendations.push({
      title: 'Tăng tưới nước',
      description: `Độ ẩm đất hiện chỉ ${iotData.humidity}% (nên >= 65%). Cây có thể bị stress nước.`,
      priority: 'high',
      action: 'Tưới nước ngay hôm nay, 2-3 lần/tuần',
    })
  }

  if (iotData.ph < 6.0 || iotData.ph > 7.5) {
    recommendations.push({
      title: 'Điều chỉnh pH đất',
      description: `pH đất hiện ${iotData.ph} (thích hợp: 6.0-7.5). Cần cân bằng lại.`,
      priority: 'medium',
      action: 'Xét à lân hoặc NPK để cân bằng pH',
    })
  }

  if (iotData.nitrogen < 120) {
    recommendations.push({
      title: 'Bổ sung đạm',
      description: `Hàm lượng đạm thấp (${iotData.nitrogen} mg/kg, nên >= 150). Ảnh hưởng đến tăng trưởng.`,
      priority: 'medium',
      action: 'Bón phân đạm (Urea) theo liều khuyến cáo',
    })
  }

  return recommendations.length > 0 ? recommendations : []
}

export const getSupplyDemandData = (crop: string, location: string): SupplyDemand => {
  return supplyDemandData[crop]?.[location] || { supply: 0, demand: 0, coverage: 0 }
}

export const getIoTData = (crop: string): IoTMetrics => {
  return mockIoTData[crop] || mockIoTData['thanh_long']
}

export const getPriceData = (crop: string, location: string) => {
  const key = `${crop}_${location}` as keyof typeof mockPriceData
  return mockPriceData[key] || mockPriceData['thanh_long_can_tho']
}

export const mergePriceData = (historical: PricePoint[], forecast: ForecastPoint[]) => {
  return [...historical, ...forecast]
}
