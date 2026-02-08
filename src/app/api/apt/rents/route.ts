import { NextRequest, NextResponse } from 'next/server';
import { fetchAptRents, parseRentItems } from '@/lib/api/molit';
import { format, subMonths } from 'date-fns';

const cache = new Map<string, { data: any; ts: number }>();
const CACHE_TTL = 1000 * 60 * 30;

export async function GET(req: NextRequest) {
  const region = req.nextUrl.searchParams.get('region');
  const aptName = req.nextUrl.searchParams.get('aptName');
  const monthsParam = parseInt(req.nextUrl.searchParams.get('months') || '12', 10);

  if (!region || !aptName) {
    return NextResponse.json({ error: 'region and aptName are required' }, { status: 400 });
  }

  try {
    const now = new Date();
    const allRents: ReturnType<typeof parseRentItems> = [];

    for (let i = 0; i < monthsParam; i++) {
      const ym = format(subMonths(now, i), 'yyyyMM');
      const cacheKey = `rents_${region}_${ym}`;
      const cached = cache.get(cacheKey);

      if (cached && Date.now() - cached.ts < CACHE_TTL) {
        allRents.push(...cached.data);
      } else {
        const { items, resultCode } = await fetchAptRents({ lawdCd: region, dealYmd: ym });
        if (resultCode === '000') {
          const parsed = parseRentItems(items);
          cache.set(cacheKey, { data: parsed, ts: Date.now() });
          allRents.push(...parsed);
        }
      }
    }

    const filtered = allRents
      .filter(r => r.aptName === aptName)
      .sort((a, b) => a.dealDate.localeCompare(b.dealDate));

    return NextResponse.json({ rents: filtered, total: filtered.length });
  } catch (e: any) {
    console.error('Rents error:', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
