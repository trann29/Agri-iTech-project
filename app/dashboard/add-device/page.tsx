'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

export default function AddDevicePage() {
  const router = useRouter()
  const { user } = useAuth()
  const [deviceName, setDeviceName] = useState('')
  const [deviceId, setDeviceId] = useState('')
  const [cropType, setCropType] = useState('thanh_long')
  const [location, setLocation] = useState('can_tho')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!user) {
      setError('Bạn chưa đăng nhập')
      setLoading(false)
      return
    }

    try {
      const { error: insertError } = await supabase
        .from('iot_devices')
        .insert({
          user_id: user.id,
          device_id: deviceId,
          device_name: deviceName,
          crop_type: cropType,
          location: location,
        })

      if (insertError) {
        setError(insertError.message)
        return
      }

      router.push('/dashboard')
    } catch (err) {
      setError('Có lỗi xảy ra')
      console.error('[v0] Add device error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">Thêm thiết bị IoT mới</h2>
        <p className="text-gray-600">Kết nối thiết bị IoT của bạn với hệ thống</p>
      </div>

      <Card className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Tên thiết bị</label>
            <Input
              type="text"
              placeholder="VD: Vườn thanh long số 1"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Mã thiết bị (Device ID)</label>
            <Input
              type="text"
              placeholder="VD: IOT-001"
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
              required
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">Mã thiết bị phải khớp với thiết bị IoT vật lý</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Loại trái cây</label>
            <select
              value={cropType}
              onChange={(e) => setCropType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              disabled={loading}
            >
              <option value="thanh_long">Thanh long</option>
              <option value="sau_rieng">Sầu riêng</option>
              <option value="dua_hau">Dưa hấu</option>
              <option value="cam_sanh">Cam sanh</option>
              <option value="other">Khác</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Vị trí (Tỉnh/Thành phố)</label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              disabled={loading}
            >
              <option value="can_tho">Cần Thơ</option>
              <option value="binh_thuan">Bình Thuận</option>
              <option value="tien_giang">Tiền Giang</option>
            </select>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded">
            <p className="text-sm">
              <strong>Hướng dẫn:</strong> Sau khi thêm thiết bị, hãy cấu hình thiết bị IoT gửi dữ liệu đến:
              <br />
              <code className="bg-blue-100 px-2 py-1 rounded inline-block mt-2">
                POST /api/iot/receive-data
              </code>
            </p>
          </div>

          <div className="flex gap-4">
            <Button
              type="submit"
              className="flex-1 bg-green-700 hover:bg-green-800"
              disabled={loading}
            >
              {loading ? 'Đang thêm...' : 'Thêm thiết bị'}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => router.back()}
              disabled={loading}
            >
              Hủy
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
