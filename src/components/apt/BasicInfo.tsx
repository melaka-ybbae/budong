'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPrice, formatArea, sqmToPyeong } from '@/lib/utils/format';
import type { ParsedTrade, ParsedRent } from '@/types/apt';

interface Props {
  trades: ParsedTrade[];
  rents: ParsedRent[];
  areas: number[];
}

export default function BasicInfo({ trades, rents, areas }: Props) {
  if (trades.length === 0) return null;

  const latestTrade = trades.reduce((a, b) => a.dealDate > b.dealDate ? a : b);
  const buildYear = latestTrade.buildYear;

  // 평당가 계산 (최근 거래 기준)
  const pricePerPyeong = latestTrade.area > 0
    ? Math.round(latestTrade.dealAmount / sqmToPyeong(latestTrade.area))
    : 0;

  // 최고가 / 최저가
  const maxTrade = trades.reduce((a, b) => a.dealAmount > b.dealAmount ? a : b);
  const minTrade = trades.reduce((a, b) => a.dealAmount < b.dealAmount ? a : b);

  // 전세 정보
  const jeonseRents = rents.filter(r => r.rentType === '전세');
  const latestJeonse = jeonseRents.length > 0
    ? jeonseRents.reduce((a, b) => a.dealDate > b.dealDate ? a : b)
    : null;

  const infoItems = [
    { label: '준공연도', value: buildYear > 0 ? `${buildYear}년` : '-' },
    { label: '전용면적', value: areas.map(a => `${a}㎡`).join(', ') || '-' },
    { label: '평당가', value: pricePerPyeong > 0 ? formatPrice(pricePerPyeong) : '-' },
    { label: '24개월 최고가', value: formatPrice(maxTrade.dealAmount) },
    { label: '24개월 최저가', value: formatPrice(minTrade.dealAmount) },
    { label: '최근 전세가', value: latestJeonse ? formatPrice(latestJeonse.deposit) : '-' },
    { label: '거래 건수', value: `매매 ${trades.length}건 / 전월세 ${rents.length}건` },
    { label: '법정동', value: `${latestTrade.dong} ${latestTrade.jibun}` },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">📋 기본 정보</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {infoItems.map(item => (
            <div key={item.label} className="space-y-1">
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="text-sm font-medium">{item.value}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
