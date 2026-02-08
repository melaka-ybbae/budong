'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPrice, formatDate } from '@/lib/utils/format';
import type { ParsedTrade, ParsedRent } from '@/types/apt';

interface Props {
  trades: ParsedTrade[];
  rents: ParsedRent[];
}

type Tab = '매매' | '전세' | '월세';

export default function TradeHistory({ trades, rents }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('매매');

  const jeonseRents = useMemo(() => rents.filter(r => r.rentType === '전세'), [rents]);
  const wolseRents = useMemo(() => rents.filter(r => r.rentType === '월세'), [rents]);

  const sortedTrades = useMemo(() =>
    [...trades].sort((a, b) => b.dealDate.localeCompare(a.dealDate)),
    [trades]
  );
  const sortedJeonse = useMemo(() =>
    [...jeonseRents].sort((a, b) => b.dealDate.localeCompare(a.dealDate)),
    [jeonseRents]
  );
  const sortedWolse = useMemo(() =>
    [...wolseRents].sort((a, b) => b.dealDate.localeCompare(a.dealDate)),
    [wolseRents]
  );

  const tabs: { label: Tab; count: number }[] = [
    { label: '매매', count: trades.length },
    { label: '전세', count: jeonseRents.length },
    { label: '월세', count: wolseRents.length },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">📋 거래 내역</CardTitle>
        <div className="flex gap-1 mt-2">
          {tabs.map(tab => (
            <button
              key={tab.label}
              onClick={() => setActiveTab(tab.label)}
              className={`text-sm px-3 py-1.5 rounded-full transition-colors ${
                activeTab === tab.label
                  ? 'bg-blue-600 text-white'
                  : 'bg-muted hover:bg-muted/80'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          {activeTab === '매매' && (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="text-left py-2 px-1 font-medium">거래일</th>
                  <th className="text-right py-2 px-1 font-medium">거래가</th>
                  <th className="text-right py-2 px-1 font-medium">면적</th>
                  <th className="text-right py-2 px-1 font-medium">층</th>
                </tr>
              </thead>
              <tbody>
                {sortedTrades.slice(0, 50).map((t, i) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-2 px-1">{formatDate(t.dealDate)}</td>
                    <td className="text-right py-2 px-1 font-medium text-blue-600">{formatPrice(t.dealAmount)}</td>
                    <td className="text-right py-2 px-1">{t.area}㎡</td>
                    <td className="text-right py-2 px-1">{t.floor}층</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === '전세' && (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="text-left py-2 px-1 font-medium">거래일</th>
                  <th className="text-right py-2 px-1 font-medium">보증금</th>
                  <th className="text-right py-2 px-1 font-medium">면적</th>
                  <th className="text-right py-2 px-1 font-medium">층</th>
                </tr>
              </thead>
              <tbody>
                {sortedJeonse.slice(0, 50).map((r, i) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-2 px-1">{formatDate(r.dealDate)}</td>
                    <td className="text-right py-2 px-1 font-medium text-purple-600">{formatPrice(r.deposit)}</td>
                    <td className="text-right py-2 px-1">{r.area}㎡</td>
                    <td className="text-right py-2 px-1">{r.floor}층</td>
                  </tr>
                ))}
                {sortedJeonse.length === 0 && (
                  <tr><td colSpan={4} className="text-center py-8 text-muted-foreground">전세 데이터가 없습니다.</td></tr>
                )}
              </tbody>
            </table>
          )}

          {activeTab === '월세' && (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="text-left py-2 px-1 font-medium">거래일</th>
                  <th className="text-right py-2 px-1 font-medium">보증금/월세</th>
                  <th className="text-right py-2 px-1 font-medium">면적</th>
                  <th className="text-right py-2 px-1 font-medium">층</th>
                </tr>
              </thead>
              <tbody>
                {sortedWolse.slice(0, 50).map((r, i) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-2 px-1">{formatDate(r.dealDate)}</td>
                    <td className="text-right py-2 px-1 font-medium text-orange-600">
                      {formatPrice(r.deposit)} / {r.monthlyRent}만
                    </td>
                    <td className="text-right py-2 px-1">{r.area}㎡</td>
                    <td className="text-right py-2 px-1">{r.floor}층</td>
                  </tr>
                ))}
                {sortedWolse.length === 0 && (
                  <tr><td colSpan={4} className="text-center py-8 text-muted-foreground">월세 데이터가 없습니다.</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        {((activeTab === '매매' && trades.length > 50) ||
          (activeTab === '전세' && jeonseRents.length > 50) ||
          (activeTab === '월세' && wolseRents.length > 50)) && (
          <p className="text-xs text-muted-foreground mt-3 text-center">최근 50건만 표시됩니다.</p>
        )}
      </CardContent>
    </Card>
  );
}
