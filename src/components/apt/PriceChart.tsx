'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Dot } from 'recharts';
import { formatPrice, formatArea } from '@/lib/utils/format';
import type { ParsedTrade } from '@/types/apt';

interface Props {
  trades: ParsedTrade[];
  areas: number[];
}

export default function PriceChart({ trades, areas }: Props) {
  const [selectedArea, setSelectedArea] = useState<number | null>(null);

  const chartData = useMemo(() => {
    const filtered = selectedArea
      ? trades.filter(t => t.area === selectedArea)
      : trades;

    return filtered
      .sort((a, b) => a.dealDate.localeCompare(b.dealDate))
      .map(t => ({
        date: t.dealDate,
        price: t.dealAmount,
        area: t.area,
        floor: t.floor,
        displayDate: t.dealDate.substring(2).replace(/-/g, '.'),
      }));
  }, [trades, selectedArea]);

  if (trades.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle className="text-lg">📈 실거래가 추이</CardTitle></CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            거래 데이터가 없습니다.
          </div>
        </CardContent>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-background border rounded-lg p-3 shadow-lg text-sm space-y-1">
        <p className="font-semibold">{d.date}</p>
        <p className="text-blue-600 font-bold">{formatPrice(d.price)}</p>
        <p className="text-muted-foreground">{d.area}㎡ · {d.floor}층</p>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <CardTitle className="text-lg">📈 실거래가 추이</CardTitle>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedArea(null)}
              className={`text-xs px-2.5 py-1 rounded-full transition-colors ${
                selectedArea === null
                  ? 'bg-blue-600 text-white'
                  : 'bg-muted hover:bg-muted/80'
              }`}
            >
              전체
            </button>
            {areas.map(a => (
              <button
                key={a}
                onClick={() => setSelectedArea(a)}
                className={`text-xs px-2.5 py-1 rounded-full transition-colors ${
                  selectedArea === a
                    ? 'bg-blue-600 text-white'
                    : 'bg-muted hover:bg-muted/80'
                }`}
              >
                {a}㎡
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-72 md:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis
                dataKey="displayDate"
                tick={{ fontSize: 11 }}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={(v: number) => {
                  if (v >= 10000) return `${Math.round(v / 10000)}억`;
                  return `${Math.round(v / 1000)}천`;
                }}
                width={45}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#2563eb"
                strokeWidth={2}
                dot={{ r: 3, fill: '#2563eb' }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
