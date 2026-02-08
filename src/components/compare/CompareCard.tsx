'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPrice, formatPercent, formatArea } from '@/lib/utils/format';
import type { ParsedTrade, ParsedRent } from '@/types/apt';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';

interface AptData {
  name: string;
  trades: ParsedTrade[];
  rents: ParsedRent[];
  color: string;
}

interface Props {
  aptA: AptData | null;
  aptB: AptData | null;
  budget: number; // 예산 (만원)
}

function getStats(trades: ParsedTrade[], rents: ParsedRent[]) {
  if (trades.length === 0) return null;
  const sorted = [...trades].sort((a, b) => a.dealDate.localeCompare(b.dealDate));
  const latest = sorted[sorted.length - 1];
  const areas = [...new Set(trades.map(t => t.area))].sort((a, b) => a - b);
  const mainArea = areas.length > 0 ? areas[Math.floor(areas.length / 2)] : 0;
  const pyeong = mainArea / 3.3058;
  const pricePerPyeong = pyeong > 0 ? Math.round(latest.dealAmount / pyeong) : 0;

  // 전세가율
  const jeonseRents = rents.filter(r => r.rentType === '전세' && Math.abs(r.area - mainArea) < 5);
  const avgJeonse = jeonseRents.length > 0
    ? Math.round(jeonseRents.reduce((s, r) => s + r.deposit, 0) / jeonseRents.length)
    : 0;
  const jeonseRatio = latest.dealAmount > 0 && avgJeonse > 0 ? Math.round(avgJeonse / latest.dealAmount * 100) : 0;

  // 상승률
  const now = new Date();
  const oneYearAgo = new Date(now); oneYearAgo.setFullYear(now.getFullYear() - 1);
  const threeYearsAgo = new Date(now); threeYearsAgo.setFullYear(now.getFullYear() - 3);

  const mainAreaTrades = sorted.filter(t => Math.abs(t.area - mainArea) < 5);
  const getAvgPrice = (after: Date) => {
    const filtered = mainAreaTrades.filter(t => new Date(t.dealDate) >= after);
    if (filtered.length === 0) return null;
    return Math.round(filtered.reduce((s, t) => s + t.dealAmount, 0) / filtered.length);
  };

  const oldestPrice = mainAreaTrades.length > 0 ? mainAreaTrades[0].dealAmount : 0;
  const avg1y = getAvgPrice(oneYearAgo);
  const avg3y = getAvgPrice(threeYearsAgo);
  const rise1y = avg1y && oldestPrice ? Math.round((latest.dealAmount - avg1y) / avg1y * 100) : null;
  const rise3y = avg3y && oldestPrice ? Math.round((latest.dealAmount - avg3y) / avg3y * 100) : null;

  return {
    latestPrice: latest.dealAmount,
    latestDate: latest.dealDate,
    pricePerPyeong,
    jeonseRatio,
    buildYear: latest.buildYear,
    mainArea,
    rise1y,
    rise3y,
  };
}

export default function CompareCard({ aptA, aptB, budget }: Props) {
  const statsA = aptA ? getStats(aptA.trades, aptA.rents) : null;
  const statsB = aptB ? getStats(aptB.trades, aptB.rents) : null;

  // 차트 데이터: 월별 평균가
  const buildChartData = () => {
    const map = new Map<string, { month: string; a?: number; b?: number }>();
    const addTrades = (trades: ParsedTrade[], key: 'a' | 'b') => {
      for (const t of trades) {
        const m = t.dealDate.substring(0, 7);
        const entry = map.get(m) || { month: m };
        const existing = entry[key];
        entry[key] = existing ? Math.round((existing + t.dealAmount) / 2) : t.dealAmount;
        map.set(m, entry);
      }
    };
    if (aptA) addTrades(aptA.trades, 'a');
    if (aptB) addTrades(aptB.trades, 'b');
    return [...map.values()].sort((a, b) => a.month.localeCompare(b.month));
  };

  const chartData = buildChartData();

  const budgetArea = (price: number, mainArea: number) => {
    if (price <= 0 || mainArea <= 0) return 0;
    const pyeongPrice = price / (mainArea / 3.3058);
    return Math.round(budget / pyeongPrice * 10) / 10;
  };

  if (!aptA && !aptB) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        두 단지를 선택하면 비교 결과가 표시됩니다.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 가격 비교 차트 */}
      {chartData.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">📈 실거래가 추이 비교</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={v => `${Math.round(v / 10000)}억`} />
                <Tooltip formatter={(v) => formatPrice(Number(v))} />
                <Legend />
                {aptA && <Line type="monotone" dataKey="a" name={aptA.name} stroke={aptA.color} dot={false} strokeWidth={2} />}
                {aptB && <Line type="monotone" dataKey="b" name={aptB.name} stroke={aptB.color} dot={false} strokeWidth={2} />}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* 지표 비교 테이블 */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">📊 지표 비교</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 pr-4">지표</th>
                  <th className="text-right py-2 px-2" style={{ color: aptA?.color }}>{aptA?.name || '-'}</th>
                  <th className="text-right py-2 pl-2" style={{ color: aptB?.color }}>{aptB?.name || '-'}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <CompareRow label="최근 거래가" a={statsA ? formatPrice(statsA.latestPrice) : '-'} b={statsB ? formatPrice(statsB.latestPrice) : '-'} />
                <CompareRow label="평당가" a={statsA ? formatPrice(statsA.pricePerPyeong) : '-'} b={statsB ? formatPrice(statsB.pricePerPyeong) : '-'} />
                <CompareRow label="전세가율" a={statsA ? `${statsA.jeonseRatio}%` : '-'} b={statsB ? `${statsB.jeonseRatio}%` : '-'} />
                <CompareRow label="준공연도" a={statsA?.buildYear ? `${statsA.buildYear}년` : '-'} b={statsB?.buildYear ? `${statsB.buildYear}년` : '-'} />
                <CompareRow label="최근 1년 상승률" a={statsA?.rise1y != null ? `${statsA.rise1y}%` : '-'} b={statsB?.rise1y != null ? `${statsB.rise1y}%` : '-'} />
                <CompareRow label="최근 3년 상승률" a={statsA?.rise3y != null ? `${statsA.rise3y}%` : '-'} b={statsB?.rise3y != null ? `${statsB.rise3y}%` : '-'} />
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* 예산 시뮬레이션 */}
      {budget > 0 && (statsA || statsB) && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">💰 예산 {formatPrice(budget)}으로</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            {statsA && aptA && (
              <p>
                <span className="font-bold" style={{ color: aptA.color }}>{aptA.name}</span>:{' '}
                약 <span className="font-bold">{budgetArea(statsA.latestPrice, statsA.mainArea)}평</span> 가능
              </p>
            )}
            {statsB && aptB && (
              <p>
                <span className="font-bold" style={{ color: aptB.color }}>{aptB.name}</span>:{' '}
                약 <span className="font-bold">{budgetArea(statsB.latestPrice, statsB.mainArea)}평</span> 가능
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function CompareRow({ label, a, b }: { label: string; a: string; b: string }) {
  return (
    <tr>
      <td className="py-2 pr-4 text-muted-foreground">{label}</td>
      <td className="py-2 px-2 text-right font-medium">{a}</td>
      <td className="py-2 pl-2 text-right font-medium">{b}</td>
    </tr>
  );
}
