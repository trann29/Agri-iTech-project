'use client'

import { useEffect, useState } from 'react'
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps'
import { Card } from '@/components/ui/card'

interface Region {
  id: string
  region_code: string
  region_name: string
  province: string
  lat: number
  lon: number
  description: string
}

interface RegionMapProps {
  regions?: Region[]
  selectedRegion?: string
  onSelectRegion?: (regionCode: string) => void
}

export function RegionMap({ regions = [], selectedRegion, onSelectRegion }: RegionMapProps) {
  const geoUrl = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'

  // Mock Mekong Delta regions
  const mekongRegions: Region[] = regions.length > 0 ? regions : [
    {
      id: '1',
      region_code: 'can_tho',
      region_name: 'Cần Thơ',
      province: 'Cần Thơ',
      lat: 10.0379,
      lon: 105.7874,
      description: 'Trung tâm kinh tế vùng Đồng bằng Sông Cửu Long',
    },
    {
      id: '2',
      region_code: 'binh_thuan',
      region_name: 'Bình Thuận',
      province: 'Bình Thuận',
      lat: 11.195,
      lon: 108.115,
      description: 'Vùng trồng thanh long chủ yếu',
    },
    {
      id: '3',
      region_code: 'tien_giang',
      region_name: 'Tiền Giang',
      province: 'Tiền Giang',
      lat: 10.3671,
      lon: 106.3591,
      description: 'Vùng nông nghiệp sản xuất lúa và trái cây',
    },
    {
      id: '4',
      region_code: 'ben_tre',
      region_name: 'Bến Tre',
      province: 'Bến Tre',
      lat: 10.2407,
      lon: 106.3658,
      description: 'Vùng chuyên canh dừa và trái cây',
    },
    {
      id: '5',
      region_code: 'kien_giang',
      region_name: 'Kiên Giang',
      province: 'Kiên Giang',
      lat: 10.0133,
      lon: 104.7676,
      description: 'Vùng trồng sầu riêng và ớt',
    },
  ]

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Bản đồ khu vực Đông bằng Sông Cửu Long</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map */}
        <div className="lg:col-span-2">
          <div className="bg-blue-50 rounded-lg overflow-hidden">
            <ComposableMap projection="geoMercator">
              <Geographies geography={geoUrl}>
                {({ geographies }) =>
                  geographies.map((geo) => (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      style={{
                        default: {
                          fill: '#f0f9ff',
                          stroke: '#cbd5e1',
                          strokeWidth: 0.75,
                          outline: 'none',
                        },
                        hover: {
                          fill: '#dbeafe',
                          stroke: '#cbd5e1',
                          strokeWidth: 0.75,
                          outline: 'none',
                        },
                        pressed: {
                          fill: '#bfdbfe',
                          stroke: '#cbd5e1',
                          strokeWidth: 0.75,
                          outline: 'none',
                        },
                      }}
                    />
                  ))
                }
              </Geographies>
              {mekongRegions.map((region) => (
                <Marker
                  key={region.region_code}
                  coordinates={[region.lon, region.lat]}
                  onClick={() => onSelectRegion?.(region.region_code)}
                >
                  <circle
                    r={selectedRegion === region.region_code ? 10 : 6}
                    fill={selectedRegion === region.region_code ? '#16a34a' : '#22c55e'}
                    stroke="#fff"
                    strokeWidth={2}
                    style={{ cursor: 'pointer' }}
                  />
                </Marker>
              ))}
            </ComposableMap>
          </div>
        </div>

        {/* Region List */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-gray-600 mb-3">Chọn khu vực</h4>
          {mekongRegions.map((region) => (
            <div
              key={region.region_code}
              onClick={() => onSelectRegion?.(region.region_code)}
              className={`p-3 rounded-lg cursor-pointer transition ${
                selectedRegion === region.region_code
                  ? 'bg-green-100 border-2 border-green-600'
                  : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <p className="font-semibold text-sm">{region.region_name}</p>
              <p className="text-xs text-gray-600">{region.description}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
