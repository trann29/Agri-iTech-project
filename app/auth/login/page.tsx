'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Mock authentication (hardcoded for demo)
    const DEMO_EMAIL = 'demo@agriitech.com'
    const DEMO_PASSWORD = 'demo123'

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800))

      if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
        // Mock user profile
        const mockUser = {
          id: 'demo-user-001',
          email: DEMO_EMAIL,
          full_name: 'Dân Nông Demo',
          phone: '0987654321',
          farm_location: 'Cần Thơ',
          crops: ['thanh_long', 'sau_rieng', 'dua_hau']
        }

        localStorage.setItem('user', JSON.stringify(mockUser))
        localStorage.setItem('demo-user', 'true')
        router.push('/dashboard')
      } else {
        setError(`Sai email hoặc mật khẩu. Demo: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`)
      }
    } catch (err) {
      setError('Lỗi khi đăng nhập. Vui lòng thử lại.')
      console.error('[v0] Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-green-700 mb-2">Agri Itech</h1>
          <p className="text-gray-600">Nông dân thông minh - Trái cây chất lượng</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Guide for test account */}
          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded text-sm">
            <p className="font-semibold mb-1">🔓 Tài khoản demo:</p>
            <p>Email: <code className="bg-white px-2 py-1 rounded">demo@agriitech.com</code></p>
            <p>Mật khẩu: <code className="bg-white px-2 py-1 rounded">demo123</code></p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Mật khẩu</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          Chưa có tài khoản?{' '}
          <Link href="/auth/signup" className="text-green-700 hover:underline font-medium">
            Đăng ký ngay
          </Link>
        </div>
      </Card>
    </div>
  )
}
