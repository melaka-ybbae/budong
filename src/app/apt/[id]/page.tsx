'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { findByCode } from '@/data/lawdCode';
import type { ParsedTrade, ParsedRent } from '@/types/apt';
import BasicInfo from '@/components/apt/BasicInfo';
import PriceChart from '@/components/apt/PriceChart';
import JeonseRatio from '@/components/apt/JeonseRatio';
import TradeHistory from '@/components/apt/TradeHistory';
import { formatPrice } from '@/lib/utils/format';

export default function AptDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [trades, setTrades] = useState<ParsedTrade[]>([]);
  const [rents, setRents] = useState<ParsedRent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Parse id: {lawdCode}_{aptName}
  const underscoreIdx = id.indexOf('_');
  const regionCode = id.substring(0, underscoreIdx);
  const aptName = decodeURIComponent(id.substring(underscoreIdx + 1));
  const regionInfo = findByCode(regionCode);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError('');
      try {
        const [tradesRes, rentsRes] = await Promise.all([
          fetch(`/api/apt/trades?region=${regionCode}&aptName=${encodeURIComponent(aptName)}&months=24`),
          fetch(`/api/apt/rents?region=${regionCode}&aptName=${encodeURIComponent(aptName)}&months=12`),
        ]);

        if (!tradesRes.ok) throw new Error('매매 데이터를 불러올 수 없습니다');

        const tradesData = await tradesRes.json();
        const rentsData = rentsRes.ok ? await rentsRes.json() : { rents: [] };

        setTrades(tradesData.trades || []);
        setRents(rentsData.rents || []);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [regionCode, aptName]);

  const latestTrade = trades.length > 0
    ? trades.reduce((a, b) => a.dealDate > b.dealDate ? a : b)
    : null;

  const areas = [...new Set(trades.map(t => t.area))].sort((a, b) => a - b);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="text-muted-foreground">데이터를 불러오는 중...</p>
        <p className="text-xs text-muted-foreground">최대 24개월 데이터를 수집합니다. 잠시만 기다려주세요.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-red-500 mb-4">⚠️ {error}</p>
        <Button variant="outline" onClick={() => router.back()}>돌아가기</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:py-10 space-y-6">
      {/* Back */}
      <Button variant="ghost" size="sm" onClick={() => router.back()} className="gap-1 -ml-2">
        <ArrowLeft className="h-4 w-4" /> 검색 결과로
      </Button>

      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold">{aptName}</h1>
        <p className="text-muted-foreground">
          {regionInfo ? `${regionInfo.region} ${regionInfo.name}` : ''} {latestTrade?.dong} {latestTrade?.jibun}
        </p>
        <div className="flex flex-wrap gap-3 text-sm">
          {latestTrade && latestTrade.buildYear > 0 && (
            <span className="px-2.5 py-1 bg-muted rounded-full">🏗️ {latestTrade.buildYear}년 준공</span>
          )}
          <span className="px-2.5 py-1 bg-muted rounded-full">📊 최근 24개월 {trades.length}건 거래</span>
          {areas.length > 0 && (
            <span className="px-2.5 py-1 bg-muted rounded-full">📐 {areas.length}개 면적 타입</span>
          )}
        </div>
        {latestTrade && (
          <div className="pt-2">
            <span className="text-sm text-muted-foreground">최근 거래가</span>
            <p className="text-2xl font-bold text-blue-600">{formatPrice(latestTrade.dealAmount)}</p>
            <p className="text-xs text-muted-foreground">
              {latestTrade.dealDate} · {latestTrade.area}㎡ · {latestTrade.floor}층
            </p>
          </div>
        )}
      </div>

      {/* Basic Info */}
      <BasicInfo trades={trades} rents={rents} areas={areas} />

      {/* Price Chart */}
      <PriceChart trades={trades} areas={areas} />

      {/* Jeonse Ratio */}
      <JeonseRatio trades={trades} rents={rents} />

      {/* Trade History */}
      <TradeHistory trades={trades} rents={rents} />

      {/* Investment Simulation CTA */}
      <div className="rounded-lg border-2 border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30 p-6 text-center space-y-3">
        <h3 className="font-semibold text-lg">💰 이 아파트 투자하면?</h3>
        <p className="text-sm text-muted-foreground">
          취득세, 양도세, 대출 이자까지 고려한 실질 수익률을 계산해 보세요.
        </p>
        <Button
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => {
            const price = latestTrade?.dealAmount || 0;
            router.push(`/simulate?price=${price}&name=${encodeURIComponent(aptName)}`);
          }}
        >
          투자 시뮬레이션 하기 →
        </Button>
      </div>
    </div>
  );
}
