'use client'

import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface Recommendation {
  id: string
  type: 'crop' | 'warning' | 'insight'
  title: string
  description: string
  confidence: number
  actions?: string[]
}

interface AiRecommendationProps {
  recommendations: Recommendation[]
}

export function AiRecommendation({ recommendations }: AiRecommendationProps) {
  if (!recommendations || recommendations.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Khuyến nghị từ AI</h3>
        <p className="text-gray-500 text-center py-8">Chưa có khuyến nghị</p>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Khuyến nghị từ AI</h3>
      <div className="space-y-4">
        {recommendations.map((rec) => {
          const variant = rec.type === 'warning' ? 'destructive' : 'default'
          const icon = rec.type === 'crop' ? '🌾' : rec.type === 'warning' ? '⚠️' : '💡'

          return (
            <Alert key={rec.id} variant={variant}>
              <AlertDescription>
                <div className="flex gap-2">
                  <span className="text-xl">{icon}</span>
                  <div className="flex-1">
                    <p className="font-semibold">{rec.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{rec.description}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-gray-500">
                        Độ tin cậy: {(rec.confidence * 100).toFixed(0)}%
                      </span>
                      {rec.actions && rec.actions.length > 0 && (
                        <div className="text-xs">
                          <p className="font-semibold text-gray-700">Hành động:</p>
                          <ul className="list-disc list-inside">
                            {rec.actions.map((action, idx) => (
                              <li key={idx}>{action}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )
        })}
      </div>
    </Card>
  )
}
