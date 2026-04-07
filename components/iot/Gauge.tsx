'use client'

import { Card } from '@/components/ui/card'

interface GaugeProps {
  value: number
  min: number
  max: number
  label: string
  unit: string
  optimal: [number, number]
  color: string
}

export function Gauge({ value, min, max, label, unit, optimal, color }: GaugeProps) {
  const percentage = ((value - min) / (max - min)) * 100
  const isOptimal = value >= optimal[0] && value <= optimal[1]

  return (
    <Card className="p-6">
      <h3 className="text-sm font-medium text-gray-600 mb-4">{label}</h3>
      
      {/* Gauge visualization */}
      <div className="mb-4">
        <div className="relative h-8 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${color}`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>

      {/* Value display */}
      <div className="flex items-end justify-between">
        <div>
          <div className="text-3xl font-bold">{value.toFixed(1)}</div>
          <div className="text-sm text-gray-600">{unit}</div>
        </div>
        {isOptimal && (
          <div className="text-green-600 text-xs font-semibold">✓ Tối ưu</div>
        )}
      </div>

      {/* Optimal range indicator */}
      <div className="mt-4 text-xs text-gray-500">
        Tối ưu: {optimal[0]} - {optimal[1]} {unit}
      </div>
    </Card>
  )
}
