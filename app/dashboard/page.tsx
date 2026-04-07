'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Link from 'next/link'

interface Device {
  id: string
  device_id: string
  device_name: string
  crop_type: string
  location: string
}

interface User {
  id: string
  email: string
  full_name: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check authentication from localStorage
    const storedUser = localStorage.getItem('user')
    const isDemo = localStorage.getItem('demo-user')

    if (!storedUser || !isDemo) {
      router.push('/auth/login')
      return
    }

    try {
      const parsedUser = JSON.parse(storedUser)
      setUser(parsedUser)
    } catch (err) {
      console.error('Failed to parse user:', err)
      router.push('/auth/login')
    }

    setLoading(false)
  }, [router])

  // Mock devices for demo
  const mockDevices: Device[] = [
    {
      id: '1',
      device_id: 'IOT-001',
      device_name: 'Cảm biến Thanh long - Cần Thơ',
      crop_type: 'thanh_long',
      location: 'Cần Thơ',
    },
    {
      id: '2',
      device_id: 'IOT-002',
      device_name: 'Cảm biến Sầu riêng - Bình Thuận',
      crop_type: 'sau_rieng',
      location: 'Bình Thuận',
    },
  ]

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700 mx-auto mb-4"></div>
        <p>Đang tải...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold mb-2">Dashboard IoT</h2>
          <p className="text-gray-600">Chào {user?.full_name}! Quản lý thiết bị IoT của bạn</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/add-device">
            <Button className="bg-blue-600 hover:bg-blue-700">➕ Thêm thiết bị</Button>
          </Link>
          <Link href="/dashboard/price-market">
            <Button className="bg-green-700 hover:bg-green-800">📈 Dự báo giá</Button>
          </Link>
        </div>
      </div>

      {/* Demo devices */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockDevices.map((device) => (
          <Card key={device.id} className="p-6 hover:shadow-lg transition">
            <div className="mb-4">

              <h3 className="text-lg font-bold">{device.device_name}</h3>
            </div>

            <div className="space-y-2 text-sm mb-4">
              <p>
                <span className="text-gray-600">Loại trái cây:</span>{' '}
                <span className="font-semibold">
                  {device.crop_type === 'thanh_long'
                    ? 'Thanh long'
                    : device.crop_type === 'sau_rieng'
                    ? 'Sầu riêng'
                    : device.crop_type === 'dua_hau'
                    ? 'Dưa hấu'
                    : 'Khác'}
                </span>
              </p>
              <p>
                <span className="text-gray-600">Vị trí:</span>{' '}
                <span className="font-semibold">{device.location}</span>
              </p>
              <p className="text-xs text-gray-500 mt-3">ID: {device.device_id}</p>
            </div>

            {/* Mock sensor data */}
            <div className="bg-gray-50 p-3 rounded mb-4 text-xs space-y-1">
              <div className="flex justify-between">
                <span>💧 Ẩm:</span>
                <span className="font-semibold">65%</span>
              </div>
              <div className="flex justify-between">
                <span>🌡️ Nhiệt:</span>
                <span className="font-semibold">28°C</span>
              </div>
              <div className="flex justify-between">
                <span>📊 pH:</span>
                <span className="font-semibold">6.8</span>
              </div>
            </div>

            <Button variant="outline" className="w-full">
              Xem chi tiết →
            </Button>
          </Card>
        ))}
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
        <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100">
          <p className="text-gray-600 text-sm mb-2">📊 Tổng thiết bị</p>
          <p className="text-3xl font-bold text-green-700">{mockDevices.length}</p>
        </Card>
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100">
          <p className="text-gray-600 text-sm mb-2">📈 Dự báo giá</p>
          <p className="text-3xl font-bold text-blue-700">3</p>
          <p className="text-xs text-gray-500 mt-1">Thanh long, Sầu riêng, Dưa hấu</p>
        </Card>
        <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100">
          <p className="text-gray-600 text-sm mb-2">⚡ Status</p>
          <p className="text-3xl font-bold text-purple-700">✓</p>
          <p className="text-xs text-gray-500 mt-1">Tất cả thiết bị hoạt động</p>
        </Card>
      </div>
    </div>
  )
}
