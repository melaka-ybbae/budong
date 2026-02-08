import { NextRequest, NextResponse } from 'next/server';
import { fetchAptTrades, parseTradeItems } from '@/lib/api/molit';
import { format, subMonths } from 'date-fns';

const cache = new Map<string, { data: any; ts: number }>();
const CACHE_TTL = 1000 * 60 * 30;

export async function GET(req: NextRequest) {
  const region = req.nextUrl.searchParams.get('region');
  const aptName = req.nextUrl.searchParams.get('aptName');
  const monthsParam = parseInt(req.nextUrl.searchParams.get('months') || '24', 10);

  if (!region || !aptName) {
    return NextResponse.json({ error: 'region and aptName are required' }, { status: 400 });
  }

  try {
    const now = new Date();
    const allTrades: ReturnType<typeof parseTradeItems> = [];

    for (let i = 0; i < monthsParam; i++) {
      const ym = format(subMonths(now, i), 'yyyyMM');
      const cacheKey = `trades_${region}_${ym}`;
      const cached = cache.get(cacheKey);

      if (cached && Date.now() - cached.ts < CACHE_TTL) {
        allTrades.push(...cached.data);
      } else {
        const { items, resultCode } = await fetchAptTrades({ lawdCd: region, dealYmd: ym });
        if (resultCode === '000') {
          const parsed = parseTradeItems(items);
          cache.set(cacheKey, { data: parsed, ts: Date.now() });
          allTrades.push(...parsed);
        }
      }
    }

    const filtered = allTrades
      .filter(t => t.aptName === aptName && !t.canceled)
      .sort((a, b) => a.dealDate.localeCompare(b.dealDate));

    return NextResponse.json({ trades: filtered, total: filtered.length });
  } catch (e: any) {
    console.error('Trades error:', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
