'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { formatPrice, formatPercent } from '@/lib/utils/format';
import type { ParsedTrade, ParsedRent } from '@/types/apt';

interface Props {
  trades: ParsedTrade[];
  rents: ParsedRent[];
}

export default function JeonseRatio({ trades, rents }: Props) {
  const jeonseRents = rents.filter(r => r.rentType === '전세');

  const { chartData, currentRatio } = useMemo(() => {
    if (trades.length === 0 || jeonseRents.length === 0) {
      return { chartData: [], currentRatio: 0 };
    }

    // Group by month, calculate average trade & jeonse prices
    const monthlyTrades = new Map<string, number[]>();
    const monthlyJeonse = new Map<string, number[]>();

    trades.forEach(t => {
      const month = t.dealDate.substring(0, 7); // YYYY-MM
      if (!monthlyTrades.has(month)) monthlyTrades.set(month, []);
      monthlyTrades.get(month)!.push(t.dealAmount);
    });

    jeonseRents.forEach(r => {
      const month = r.dealDate.substring(0, 7);
      if (!monthlyJeonse.has(month)) monthlyJeonse.set(month, []);
      monthlyJeonse.get(month)!.push(r.deposit);
    });

    // Build chart data for months where both exist
    const allMonths = [...new Set([...monthlyTrades.keys(), ...monthlyJeonse.keys()])].sort();
    let lastTradeAvg = 0;
    let lastJeonseAvg = 0;

    const data = allMonths.map(month => {
      const tradePrices = monthlyTrades.get(month);
      const jeonsePrices = monthlyJeonse.get(month);

      if (tradePrices) lastTradeAvg = tradePrices.reduce((a, b) => a + b, 0) / tradePrices.length;
      if (jeonsePrices) lastJeonseAvg = jeonsePrices.reduce((a, b) => a + b, 0) / jeonsePrices.length;

      const ratio = lastTradeAvg > 0 ? (lastJeonseAvg / lastTradeAvg) * 100 : 0;
      return {
        month,
        displayMonth: month.substring(2).replace('-', '.'),
        tradeAvg: Math.round(lastTradeAvg),
        jeonseAvg: Math.round(lastJeonseAvg),
        ratio: Math.round(ratio * 10) / 10,
      };
    }).filter(d => d.ratio > 0);

    const current = data.length > 0 ? data[data.length - 1].ratio : 0;
    return { chartData: data, currentRatio: current };
  }, [trades, jeonseRents]);

  const ratioColor = currentRatio >= 70 ? 'text-red-500' : currentRatio >= 50 ? 'text-orange-500' : 'text-green-500';
  const ratioLabel = currentRatio >= 70 ? '높음 (갭투자 유리)' : currentRatio >= 50 ? '보통' : '낮음';

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <CardTitle className="text-lg">📊 전세가율</CardTitle>
          {currentRatio > 0 && (
            <div className="text-right">
              <span className={`text-2xl font-bold ${ratioColor}`}>
                {formatPercent(currentRatio)}
              </span>
              <p className="text-xs text-muted-foreground">{ratioLabel}</p>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-muted-foreground gap-2">
            <p>전세가율을 계산할 수 없습니다.</p>
            <p className="text-xs">매매와 전세 데이터가 모두 필요합니다.</p>
          </div>
        ) : (
          <>
            <div className="h-64 md:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="displayMonth" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    domain={[0, 100]}
                    tickFormatter={(v: number) => `${v}%`}
                    width={40}
                  />
                  <Tooltip
                    content={({ active, payload }: any) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="bg-background border rounded-lg p-3 shadow-lg text-sm space-y-1">
                          <p className="font-semibold">{d.month}</p>
                          <p>전세가율: <span className="font-bold">{d.ratio}%</span></p>
                          <p className="text-muted-foreground">매매 평균: {formatPrice(d.tradeAvg)}</p>
                          <p className="text-muted-foreground">전세 평균: {formatPrice(d.jeonseAvg)}</p>
                        </div>
                      );
                    }}
                  />
                  <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="5 5" label={{ value: '70%', fontSize: 10, fill: '#ef4444' }} />
                  <Area
                    type="monotone"
                    dataKey="ratio"
                    stroke="#8b5cf6"
                    fill="#8b5cf6"
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              💡 전세가율이 70% 이상이면 갭투자에 유리합니다. 매매가 대비 전세가가 높아 적은 자기자본으로 투자가 가능합니다.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
