'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, MapPin, TrendingUp, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SEOUL_CODES, GYEONGGI_CODES, type LawdCodeEntry } from '@/data/lawdCode';
import { formatPrice, formatArea } from '@/lib/utils/format';

interface SearchResult {
  complexName: string;
  dong: string;
  jibun: string;
  buildYear: number;
  recentPrice: number;
  recentDate: string;
  areas: number[];
  tradeCount: number;
}

const REGIONS: { label: string; codes: LawdCodeEntry[] }[] = [
  { label: '서울', codes: SEOUL_CODES },
  { label: '경기', codes: GYEONGGI_CODES },
];

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedRegion, setSelectedRegion] = useState('서울');
  const [selectedCode, setSelectedCode] = useState('11680'); // 강남구 default
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const currentCodes = REGIONS.find(r => r.label === selectedRegion)?.codes || [];

  const doSearch = useCallback(async (code: string, q: string) => {
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const params = new URLSearchParams({ region: code });
      if (q) params.set('q', q);
      const res = await fetch(`/api/apt/search?${params}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || '검색 실패');
      }
      const data = await res.json();
      setResults(data.results);
    } catch (e: any) {
      setError(e.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto search if q param exists
  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setQuery(q);
      doSearch(selectedCode, q);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    doSearch(selectedCode, query);
  };

  const handleCardClick = (result: SearchResult) => {
    const id = `${selectedCode}_${encodeURIComponent(result.complexName)}`;
    router.push(`/apt/${id}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:py-12">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">아파트 검색</h1>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="space-y-4 mb-8">
        {/* Region selectors */}
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedRegion}
            onChange={(e) => {
              setSelectedRegion(e.target.value);
              const codes = REGIONS.find(r => r.label === e.target.value)?.codes || [];
              if (codes.length > 0) setSelectedCode(codes[0].code);
            }}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            {REGIONS.map(r => (
              <option key={r.label} value={r.label}>{r.label}</option>
            ))}
          </select>

          <select
            value={selectedCode}
            onChange={(e) => setSelectedCode(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm flex-1 sm:max-w-[200px]"
          >
            {currentCodes.map(c => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>

          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="단지명 검색 (비워두면 전체)"
              className="pl-10"
            />
          </div>

          <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : '검색'}
          </Button>
        </div>
      </form>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 p-4 mb-6 text-red-600 dark:text-red-400 text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="rounded-lg border p-4 animate-pulse">
              <div className="h-5 bg-muted rounded w-1/3 mb-3" />
              <div className="h-4 bg-muted rounded w-1/2 mb-2" />
              <div className="h-4 bg-muted rounded w-1/4" />
            </div>
          ))}
        </div>
      )}

      {/* Results */}
      {!loading && searched && (
        <>
          <p className="text-sm text-muted-foreground mb-4">
            검색 결과 {results.length}건
          </p>
          <div className="space-y-3">
            {results.map((r, i) => (
              <Card
                key={`${r.complexName}_${i}`}
                className="cursor-pointer hover:border-blue-400 transition-colors"
                onClick={() => handleCardClick(r)}
              >
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-lg">{r.complexName}</h3>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{r.dong} {r.jibun}</span>
                        {r.buildYear > 0 && <span className="ml-2">· {r.buildYear}년</span>}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {r.areas.slice(0, 5).map(a => (
                          <span key={a} className="inline-block text-xs px-2 py-0.5 bg-muted rounded-full">
                            {a}㎡
                          </span>
                        ))}
                        {r.areas.length > 5 && (
                          <span className="text-xs text-muted-foreground">+{r.areas.length - 5}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right sm:min-w-[140px]">
                      <div className="flex items-center gap-1 justify-end">
                        <TrendingUp className="h-4 w-4 text-blue-600" />
                        <span className="font-bold text-lg text-blue-600">
                          {formatPrice(r.recentPrice)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        최근 거래 · {r.tradeCount}건
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {results.length === 0 && !error && (
            <div className="text-center py-16 text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p>검색 결과가 없습니다.</p>
              <p className="text-sm mt-1">다른 지역이나 검색어를 시도해 보세요.</p>
            </div>
          )}
        </>
      )}

      {!searched && !loading && (
        <div className="text-center py-16 text-muted-foreground">
          <Search className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p>지역을 선택하고 검색 버튼을 눌러주세요.</p>
          <p className="text-sm mt-1">단지명을 입력하면 해당 단지만 검색됩니다.</p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-12"><Loader2 className="h-8 w-8 animate-spin mx-auto" /></div>}>
      <SearchContent />
    </Suspense>
  );
}
