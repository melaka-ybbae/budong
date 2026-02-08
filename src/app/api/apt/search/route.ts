import { NextRequest, NextResponse } from 'next/server';
import { fetchAptTrades, parseTradeItems } from '@/lib/api/molit';
import { format, subMonths } from 'date-fns';

// Simple in-memory cache
const cache = new Map<string, { data: any; ts: number }>();
const CACHE_TTL = 1000 * 60 * 30; // 30 min

export async function GET(req: NextRequest) {
  const region = req.nextUrl.searchParams.get('region');
  const q = req.nextUrl.searchParams.get('q') || '';

  if (!region) {
    return NextResponse.json({ error: 'region (법정동코드 5자리) is required' }, { status: 400 });
  }

  try {
    // Fetch recent 3 months of trade data
    const now = new Date();
    const months = [0, 1, 2].map(i => format(subMonths(now, i), 'yyyyMM'));

    const cacheKey = `search_${region}_${months[0]}`;
    let allTrades: ReturnType<typeof parseTradeItems> = [];

    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.ts < CACHE_TTL) {
      allTrades = cached.data;
    } else {
      // Fetch all months in sequence (rate limited)
      for (const ym of months) {
        const { items, resultCode } = await fetchAptTrades({ lawdCd: region, dealYmd: ym });
        if (resultCode === '000') {
          allTrades.push(...parseTradeItems(items));
        }
      }
      // Filter canceled
      allTrades = allTrades.filter(t => !t.canceled);
      cache.set(cacheKey, { data: allTrades, ts: Date.now() });
    }

    // Group by complex (aptName + dong)
    const aptMap = new Map<string, {
      complexName: string;
      dong: string;
      jibun: string;
      buildYear: number;
      recentPrice: number;
      recentDate: string;
      areas: number[];
      tradeCount: number;
    }>();

    for (const t of allTrades) {
      const key = t.aptName;
      const existing = aptMap.get(key);
      if (!existing) {
        aptMap.set(key, {
          complexName: t.aptName,
          dong: t.dong,
          jibun: t.jibun,
          buildYear: t.buildYear,
          recentPrice: t.dealAmount,
          recentDate: t.dealDate,
          areas: [t.area],
          tradeCount: 1,
        });
      } else {
        existing.tradeCount++;
        if (!existing.areas.includes(t.area)) existing.areas.push(t.area);
        if (t.dealDate > existing.recentDate) {
          existing.recentPrice = t.dealAmount;
          existing.recentDate = t.dealDate;
        }
      }
    }

    let results = Array.from(aptMap.values());

    // Filter by query
    if (q) {
      const lower = q.toLowerCase();
      results = results.filter(r =>
        r.complexName.toLowerCase().includes(lower) ||
        r.dong.toLowerCase().includes(lower)
      );
    }

    // Sort by trade count desc
    results.sort((a, b) => b.tradeCount - a.tradeCount);

    return NextResponse.json({
      results: results.slice(0, 50).map(r => ({
        ...r,
        areas: r.areas.sort((a, b) => a - b),
      })),
      total: results.length,
      region,
    });
  } catch (e: any) {
    console.error('Search error:', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
