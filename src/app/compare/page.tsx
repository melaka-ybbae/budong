'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CompareCard from '@/components/compare/CompareCard';
import { SEOUL_CODES, GYEONGGI_CODES } from '@/data/lawdCode';
import type { ParsedTrade, ParsedRent } from '@/types/apt';
import { Loader2 } from 'lucide-react';
import { formatPrice } from '@/lib/utils/format';

interface AptSelection {
  regionCode: string;
  aptName: string;
}

interface AptData {
  name: string;
  trades: ParsedTrade[];
  rents: ParsedRent[];
  color: string;
}

const REGIONS = [
  { label: '서울', codes: SEOUL_CODES },
  { label: '경기', codes: GYEONGGI_CODES },
];

function AptSelector({ label, color, value, onChange }: {
  label: string;
  color: string;
  value: AptSelection;
  onChange: (v: AptSelection) => void;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm" style={{ color }}>{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Label className="text-xs">구/시 선택</Label>
          <Select value={value.regionCode} onValueChange={v => onChange({ ...value, regionCode: v })}>
            <SelectTrigger><SelectValue placeholder="지역 선택" /></SelectTrigger>
            <SelectContent>
              {REGIONS.map(region => (
                <div key={region.label}>
                  <div className="px-2 py-1 text-xs font-bold text-muted-foreground">{region.label}</div>
                  {region.codes.map(c => (
                    <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
                  ))}
                </div>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">아파트명</Label>
          <Input
            value={value.aptName}
            onChange={e => onChange({ ...value, aptName: e.target.value })}
            placeholder="아파트명 입력"
          />
        </div>
      </CardContent>
    </Card>
  );
}

export default function ComparePage() {
  const [selA, setSelA] = useState<AptSelection>({ regionCode: '', aptName: '' });
  const [selB, setSelB] = useState<AptSelection>({ regionCode: '', aptName: '' });
  const [aptA, setAptA] = useState<AptData | null>(null);
  const [aptB, setAptB] = useState<AptData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [budget, setBudget] = useState(0);

  const fetchApt = async (sel: AptSelection, color: string): Promise<AptData | null> => {
    if (!sel.regionCode || !sel.aptName) return null;
    const [tradesRes, rentsRes] = await Promise.all([
      fetch(`/api/apt/trades?region=${sel.regionCode}&aptName=${encodeURIComponent(sel.aptName)}&months=24`),
      fetch(`/api/apt/rents?region=${sel.regionCode}&aptName=${encodeURIComponent(sel.aptName)}&months=12`),
    ]);
    if (!tradesRes.ok) throw new Error(`${sel.aptName} 데이터를 불러올 수 없습니다`);
    const tradesData = await tradesRes.json();
    const rentsData = rentsRes.ok ? await rentsRes.json() : { rents: [] };
    return {
      name: sel.aptName,
      trades: tradesData.trades || [],
      rents: rentsData.rents || [],
      color,
    };
  };

  const handleCompare = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [a, b] = await Promise.all([
        fetchApt(selA, '#3b82f6'),
        fetchApt(selB, '#f97316'),
      ]);
      setAptA(a);
      setAptB(b);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [selA, selB]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-10 space-y-6">
      <h1 className="text-2xl md:text-3xl font-bold">🏘️ 지역 비교</h1>

      {/* 선택 영역 */}
      <div className="grid gap-4 md:grid-cols-2">
        <AptSelector label="🔵 단지 A" color="#3b82f6" value={selA} onChange={setSelA} />
        <AptSelector label="🟠 단지 B" color="#f97316" value={selB} onChange={setSelB} />
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <Button
          onClick={handleCompare}
          disabled={loading || (!selA.aptName && !selB.aptName)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> 비교 중...</> : '비교하기'}
        </Button>
        <div className="flex items-end gap-2">
          <div>
            <Label className="text-xs">예산 (만원)</Label>
            <Input
              type="number" value={budget || ''}
              onChange={e => setBudget(Number(e.target.value) || 0)}
              placeholder="예: 100000"
              className="w-40"
            />
          </div>
          {budget > 0 && <span className="text-sm text-muted-foreground mb-2">{formatPrice(budget)}</span>}
        </div>
      </div>

      {error && <p className="text-red-500 text-sm">⚠️ {error}</p>}

      {/* 비교 결과 */}
      <CompareCard aptA={aptA} aptB={aptB} budget={budget} />
    </div>
  );
}
