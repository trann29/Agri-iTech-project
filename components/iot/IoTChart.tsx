'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Card } from '@/components/ui/card'

interface ChartData {
  time: string
  temperature?: number
  humidity?: number
  ph?: number
  nitrogen?: number
  phosphorus?: number
  potassium?: number
}

interface IoTChartProps {
  data: ChartData[]
  metric: 'temperature' | 'humidity' | 'ph' | 'nitrogen'
  title: string
  color: string
}

export function IoTChart({ data, metric, title, color }: IoTChartProps) {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" tick={{ fontSize: 12 }} />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey={metric}
            stroke={color}
            dot={false}
            name={title}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}
