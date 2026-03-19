'use client';

import { formatPace } from '@/lib/utils';
import type { Split } from '@/types';

interface SplitsTableProps {
  splits: Split[];
}

export default function SplitsTable({ splits }: SplitsTableProps) {
  if (splits.length === 0) return null;

  const fastestPace = Math.min(...splits.map((s) => s.paceSeconds));
  const slowestPace = Math.max(...splits.map((s) => s.paceSeconds));

  function paceBarWidth(pace: number): number {
    if (slowestPace === fastestPace) return 100;
    return 30 + ((slowestPace - pace) / (slowestPace - fastestPace)) * 70;
  }

  function paceBarColor(pace: number): string {
    if (slowestPace === fastestPace) return '#FF4D00';
    const ratio = (pace - fastestPace) / (slowestPace - fastestPace);
    const hue = (1 - ratio) * 120;
    return `hsl(${hue}, 75%, 50%)`;
  }

  return (
    <div className="card p-0 overflow-hidden">
      <div className="px-4 pt-4 pb-2">
        <h3 className="text-sm font-medium text-[#F5F5F5]">Splits</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm" aria-label="Activity splits per kilometer">
          <thead>
            <tr className="border-b border-[#2C2C2C]">
              <th className="text-left px-4 py-2 text-[#888888] font-medium text-xs">KM</th>
              <th className="text-left px-4 py-2 text-[#888888] font-medium text-xs">Pace</th>
              <th className="text-left px-4 py-2 text-[#888888] font-medium text-xs hidden sm:table-cell">Elev ↑</th>
              <th className="text-left px-4 py-2 text-[#888888] font-medium text-xs hidden sm:table-cell">Elev ↓</th>
              {splits.some((s) => s.heartRate) && (
                <th className="text-left px-4 py-2 text-[#888888] font-medium text-xs hidden md:table-cell">HR</th>
              )}
              <th className="text-left px-4 py-2 text-[#888888] font-medium text-xs w-1/3"></th>
            </tr>
          </thead>
          <tbody>
            {splits.map((split) => (
              <tr
                key={split.km}
                className="border-b border-[#2C2C2C]/50 hover:bg-[#242424] transition-colors"
              >
                <td className="px-4 py-2.5 font-mono text-[#F5F5F5] font-medium">
                  {split.km}
                </td>
                <td className="px-4 py-2.5 font-mono text-[#F5F5F5] font-bold">
                  {formatPace(split.paceSeconds)} /km
                </td>
                <td className="px-4 py-2.5 font-mono text-[#888888] text-xs hidden sm:table-cell">
                  +{Math.round(split.elevationGain)}m
                </td>
                <td className="px-4 py-2.5 font-mono text-[#888888] text-xs hidden sm:table-cell">
                  -{Math.round(split.elevationLoss)}m
                </td>
                {splits.some((s) => s.heartRate) && (
                  <td className="px-4 py-2.5 font-mono text-[#888888] text-xs hidden md:table-cell">
                    {split.heartRate ? `${split.heartRate} bpm` : '--'}
                  </td>
                )}
                <td className="px-4 py-2.5">
                  <div className="h-2 rounded-full bg-[#2C2C2C] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${paceBarWidth(split.paceSeconds)}%`,
                        backgroundColor: paceBarColor(split.paceSeconds),
                      }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
