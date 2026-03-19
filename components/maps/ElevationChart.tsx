'use client';

import { useState, useRef } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface ElevationPoint {
  distance: number; // km
  elevation: number; // meters
  grade?: number;
}

interface ElevationChartProps {
  data: ElevationPoint[];
  height?: number;
  onHover?: (index: number | null) => void;
}

export default function ElevationChart({ data, height = 200, onHover }: ElevationChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div
        className="card flex items-center justify-center"
        style={{ height }}
      >
        <p className="text-[#888888] text-sm">No elevation data available</p>
      </div>
    );
  }

  const minElev = Math.floor(Math.min(...data.map((d) => d.elevation)) - 10);
  const maxElev = Math.ceil(Math.max(...data.map((d) => d.elevation)) + 10);

  return (
    <div className="card p-0 overflow-hidden">
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium text-[#F5F5F5]">Elevation Profile</h3>
        {activeIndex !== null && data[activeIndex] && (
          <span className="font-mono text-xs text-[#888888]">
            {data[activeIndex].elevation.toFixed(0)}m at {data[activeIndex].distance.toFixed(1)}km
          </span>
        )}
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart
          data={data}
          margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
          onMouseMove={(e) => {
            if (e?.activeTooltipIndex !== undefined) {
              const idx = typeof e.activeTooltipIndex === 'number' 
                ? e.activeTooltipIndex 
                : null;
              if (idx !== null) {
                setActiveIndex(idx);
                onHover?.(idx);
              }
            }
          }}
          onMouseLeave={() => {
            setActiveIndex(null);
            onHover?.(null);
          }}
        >
          <defs>
            <linearGradient id="elevGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF4D00" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#FF4D00" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#2C2C2C"
            horizontal={true}
            vertical={false}
          />
          <XAxis
            dataKey="distance"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#888888', fontSize: 11 }}
            tickFormatter={(v) => `${v.toFixed(0)}km`}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[minElev, maxElev]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#888888', fontSize: 11 }}
            tickFormatter={(v) => `${v}m`}
            width={45}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.[0]) return null;
              const d = payload[0].payload as ElevationPoint;
              return (
                <div className="bg-[#242424] border border-[#2C2C2C] rounded-lg px-3 py-2 shadow-xl">
                  <p className="font-mono text-xs text-[#F5F5F5]">
                    {d.elevation.toFixed(0)}m
                  </p>
                  <p className="text-[#888888] text-[10px]">
                    at {d.distance.toFixed(2)} km
                  </p>
                  {d.grade !== undefined && (
                    <p className="text-[#888888] text-[10px]">
                      Grade: {d.grade.toFixed(1)}%
                    </p>
                  )}
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="elevation"
            stroke="#FF4D00"
            strokeWidth={2}
            fill="url(#elevGradient)"
            animationDuration={800}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
