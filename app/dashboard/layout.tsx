'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface User {
  id: string
  email: string
  full_name: string
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    // Public mode: if có localStorage user thì lấy để hiển thị tên, nếu không thì dùng tên mạc định
    const storedUser = localStorage.getItem('user')

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        setUser(parsedUser)
      } catch (err) {
        console.error('Failed to parse user:', err)
      }
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('demo-user')
    window.location.href = '/'
  }

  const navItems = [
    { href: '/dashboard', label: 'Tổng quan', icon: '📊' },
    { href: '/dashboard/price-market', label: 'Thị trường giá', icon: '📈' },
    { href: '/dashboard/add-device', label: 'Thêm thiết bị', icon: '➕' },
  ]

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow">
        <div className="p-6 border-b">
          <h1 className="text-2xl font-bold text-green-700">Agri Itech</h1>
          <p className="text-sm text-gray-600">Nông dân thông minh</p>
        </div>

        <nav className="p-6 space-y-2">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div className="px-4 py-3 rounded-lg hover:bg-green-50 transition cursor-pointer">
                <p className="text-sm font-medium text-gray-700">
                  <span className="mr-2">{item.icon}</span>
                  {item.label}
                </p>
              </div>
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 w-64 p-6 border-t bg-white">
          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Chào,</p>
            <p className="font-semibold text-gray-900">{user?.full_name || 'User'}</p>
            <p className="text-xs text-gray-500">{user?.email || 'demo@agriitech.com'}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition text-sm font-medium"
          >
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <header className="bg-white shadow">
          <div className="px-8 py-4">
            <h2 className="text-xl font-semibold text-gray-800">Dashboard</h2>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
