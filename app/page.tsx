'use client'

import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">

      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-green-700">Agri Itech</h1>
            <p className="text-gray-600 text-sm">Agri Itech - Nông nghiệp thông minh & bền vứng</p>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              Giải pháp nông nghiệp thông minh 
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Theo dõi chỉ số đất, nhận khuyến nghị AI, dự báo giá nông sản.
            </p>

            <Button
              size="lg"
              className="bg-green-700 hover:bg-green-800"
              onClick={() => {
                localStorage.setItem("demo-user", "true")
                window.location.href = "/dashboard"
              }}
            >
              Bắt đầu ngay
            </Button>
          </div>

          <div className="bg-gradient-to-br from-green-200 to-blue-200 rounded-lg h-96 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">🍉🥭🍊</div>
              <p className="text-gray-700 font-semibold">
                Thanh long - Sầu riêng - Dưa hấu - Cam sành
              </p>
            </div>
          </div>
        </div>
      </main>

    </div>
  )
}