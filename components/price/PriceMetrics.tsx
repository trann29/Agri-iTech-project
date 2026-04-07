'use client'

import { Card } from '@/components/ui/card'

interface MetricCardProps {
  icon?: string
  title: string
  value: string | number
  unit?: string
  trend?: 'up' | 'down' | 'neutral'
  trendPercent?: string
  backgroundColor?: string
  valueColor?: string
  details?: Array<{ label: string; value: string | number }>
}

export function MetricCard({
  icon,
  title,
  value,
  unit,
  trend,
  trendPercent,
  backgroundColor = 'from-green-50 to-green-100',
  valueColor = 'text-green-700',
  details,
}: MetricCardProps) {
  return (
    <Card className={`p-6 bg-gradient-to-br ${backgroundColor}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-gray-600 text-sm mb-2 flex items-center gap-2">
            {icon && <span>{icon}</span>}
            {title}
          </p>
          <p className={`text-3xl font-bold ${valueColor}`}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {unit && <p className="text-xs text-gray-500 mt-1">{unit}</p>}
        </div>
        {trend && trendPercent && (
          <div
            className={`flex items-center gap-1 text-sm font-semibold ml-4 ${
              trend === 'up' ? 'text-red-600' : trend === 'down' ? 'text-green-600' : 'text-gray-600'
            }`}
          >
            {trend === 'up' ? '📈' : trend === 'down' ? '📉' : '→'}
            {trendPercent}
          </div>
        )}
      </div>

      {details && details.length > 0 && (
        <div className="mt-4 pt-4 border-t border-white/50 space-y-2">
          {details.map((detail, idx) => (
            <div key={idx} className="flex justify-between text-xs text-gray-600">
              <span>{detail.label}</span>
              <span className="font-semibold">{detail.value}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

export function RecommendationCard({
  title,
  description,
  action,
  priority = 'medium',
}: {
  title: string
  description: string
  action: string
  priority?: 'high' | 'medium' | 'low'
}) {
  const styles = {
    high: 'border-l-red-600 bg-red-50',
    medium: 'border-l-yellow-600 bg-yellow-50',
    low: 'border-l-blue-600 bg-blue-50',
  }

  const icons = {
    high: '⚠️',
    medium: '⚡',
    low: 'ℹ️',
  }

  return (
    <Card className={`p-6 border-l-4 ${styles[priority]}`}>
      <div className="flex items-start gap-3">
        <div className="text-xl">{icons[priority]}</div>
        <div className="flex-1">
          <h4 className="font-semibold text-sm mb-1">{title}</h4>
          <p className="text-sm text-gray-600 mb-2">{description}</p>
          <div className="bg-white px-3 py-2 rounded text-xs font-mono text-gray-700 border border-gray-200">
            💡 {action}
          </div>
        </div>
      </div>
    </Card>
  )
}

export function StatDetail({
  label,
  value,
  icon,
  color = 'text-gray-700',
}: {
  label: string
  value: string | number
  icon?: string
  color?: string
}) {
  return (
    <div className="flex justify-between items-center pb-3 border-b last:border-b-0">
      <span className="flex items-center gap-2 text-sm">
        {icon && <span>{icon}</span>}
        {label}
      </span>
      <span className={`font-bold text-lg ${color}`}>{value}</span>
    </div>
  )
}
