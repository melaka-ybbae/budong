/**
 * 실거래가 데이터 수집 스크립트
 * 실행: npx ts-node --project tsconfig.scripts.json scripts/collect-trades.ts
 */
import * as path from 'path';
import * as fs from 'fs';
import { config } from 'dotenv';

config({ path: path.resolve(__dirname, '..', '.env.local') });

async function main() {
  const { parseStringPromise } = await import('xml2js');

  const APT_TRADE_URL = 'https://apis.data.go.kr/1613000/RTMSDataSvcAptTradeDev/getRTMSDataSvcAptTradeDev';
  const APT_RENT_URL = 'https://apis.data.go.kr/1613000/RTMSDataSvcAptRent/getRTMSDataSvcAptRent';

  const API_KEY = process.env.MOLIT_API_KEY;
  if (!API_KEY) { console.error('❌ MOLIT_API_KEY not found'); process.exit(1); }

  let lastReq = 0;
  async function rateLimit() {
    const now = Date.now();
    if (now - lastReq < 700) await new Promise(r => setTimeout(r, 700 - (now - lastReq)));
    lastReq = Date.now();
  }

  async function fetchWithRetry(url: string, retries = 3): Promise<string> {
    for (let i = 0; i < retries; i++) {
      await rateLimit();
      try {
        const res = await fetch(url);
        if (!res.ok) {
          if (res.status >= 500 || res.status === 429) { await new Promise(r => setTimeout(r, 2000 * (i + 1))); continue; }
          throw new Error(`HTTP ${res.status}`);
        }
        return await res.text();
      } catch (e) {
        if (i === retries - 1) throw e;
        await new Promise(r => setTimeout(r, 2000 * (i + 1)));
      }
    }
    throw new Error('Max retries');
  }

  function buildUrl(base: string, lawdCd: string, dealYmd: string): string {
    const url = new URL(base);
    url.searchParams.set('serviceKey', API_KEY!);
    url.searchParams.set('LAWD_CD', lawdCd);
    url.searchParams.set('DEAL_YMD', dealYmd);
    url.searchParams.set('pageNo', '1');
    url.searchParams.set('numOfRows', '1000');
    return url.toString();
  }

  function parseAmount(val: string): number {
    return parseInt(val?.replace(/,/g, '').trim() || '0', 10) || 0;
  }

  const TARGETS = [
    { code: '11680', name: '강남구' },
    { code: '11650', name: '서초구' },
    { code: '11710', name: '송파구' },
    { code: '11740', name: '강동구' },
    { code: '11440', name: '마포구' },
    { code: '11560', name: '영등포구' },
    { code: '11200', name: '성동구' },
    { code: '11170', name: '용산구' },
  ];

  function getRecentMonths(count: number): string[] {
    const months: string[] = [];
    const now = new Date();
    for (let i = 0; i < count; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(`${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
    return months;
  }

  const months = getRecentMonths(6);
  const outDir = path.resolve(__dirname, '..', 'data', 'trades');
  fs.mkdirSync(outDir, { recursive: true });

  const totalTasks = TARGETS.length * months.length;
  let done = 0;

  console.log(`📊 수집 시작: ${TARGETS.length}개 구 × ${months.length}개월 = ${totalTasks}건`);
  console.log(`📅 기간: ${months[months.length - 1]} ~ ${months[0]}`);
  console.log('');

  const allTrades: any[] = [];
  const allRents: any[] = [];

  for (const target of TARGETS) {
    for (const month of months) {
      done++;
      const pct = Math.round((done / totalTasks) * 100);
      process.stdout.write(`\r[${pct}%] ${target.name} ${month} 매매...`);

      try {
        const tradeXml = await fetchWithRetry(buildUrl(APT_TRADE_URL, target.code, month));
        const tradeParsed = await parseStringPromise(tradeXml, { explicitArray: false, trim: true });
        const tradeHeader = tradeParsed?.response?.header;

        if (tradeHeader?.resultCode === '000') {
          const rawItems = tradeParsed?.response?.body?.items?.item;
          if (rawItems) {
            const items = Array.isArray(rawItems) ? rawItems : [rawItems];
            const parsed = items.map((item: any) => ({
              aptName: item.aptNm?.trim() || '',
              aptSeq: item.aptSeq?.trim() || '',
              dealAmount: parseAmount(item.dealAmount),
              dealDate: `${item.dealYear}-${String(item.dealMonth).padStart(2, '0')}-${String(item.dealDay).padStart(2, '0')}`,
              area: parseFloat(item.excluUseAr) || 0,
              floor: parseInt(item.floor, 10) || 0,
              buildYear: parseInt(item.buildYear, 10) || 0,
              dong: item.umdNm?.trim() || '',
              jibun: item.jibun?.trim() || '',
              lawdCode: target.code,
              regionName: target.name,
              roadName: item.roadNm?.trim() || '',
            }));
            allTrades.push(...parsed);
            process.stdout.write(` ${items.length}건`);
          } else {
            process.stdout.write(` 0건`);
          }
        } else {
          process.stdout.write(` ⚠️ ${tradeHeader?.resultCode}: ${tradeHeader?.resultMsg}`);
        }

        process.stdout.write(` | 전월세...`);
        const rentXml = await fetchWithRetry(buildUrl(APT_RENT_URL, target.code, month));
        const rentParsed = await parseStringPromise(rentXml, { explicitArray: false, trim: true });
        const rentHeader = rentParsed?.response?.header;

        if (rentHeader?.resultCode === '000') {
          const rawItems = rentParsed?.response?.body?.items?.item;
          if (rawItems) {
            const items = Array.isArray(rawItems) ? rawItems : [rawItems];
            const parsed = items.map((item: any) => {
              const monthly = parseAmount(item.monthlyRent);
              return {
                aptName: item.aptNm?.trim() || '',
                aptSeq: item.aptSeq?.trim() || '',
                deposit: parseAmount(item.deposit),
                monthlyRent: monthly,
                rentType: monthly > 0 ? '월세' : '전세',
                dealDate: `${item.dealYear}-${String(item.dealMonth).padStart(2, '0')}-${String(item.dealDay).padStart(2, '0')}`,
                area: parseFloat(item.excluUseAr) || 0,
                floor: parseInt(item.floor, 10) || 0,
                buildYear: parseInt(item.buildYear, 10) || 0,
                dong: item.umdNm?.trim() || '',
                jibun: item.jibun?.trim() || '',
                lawdCode: target.code,
                regionName: target.name,
              };
            });
            allRents.push(...parsed);
            process.stdout.write(`${items.length}건`);
          } else {
            process.stdout.write(`0건`);
          }
        } else {
          process.stdout.write(`⚠️ ${rentHeader?.resultCode}: ${rentHeader?.resultMsg}`);
        }

        console.log('');
      } catch (e: any) {
        console.log(` ❌ ${e.message}`);
      }
    }
  }

  const tradeFile = path.join(outDir, `trades_${months[months.length - 1]}_${months[0]}.json`);
  const rentFile = path.join(outDir, `rents_${months[months.length - 1]}_${months[0]}.json`);

  fs.writeFileSync(tradeFile, JSON.stringify(allTrades, null, 2), 'utf-8');
  fs.writeFileSync(rentFile, JSON.stringify(allRents, null, 2), 'utf-8');

  console.log('');
  console.log(`✅ 완료!`);
  console.log(`   매매: ${allTrades.length}건 → ${tradeFile}`);
  console.log(`   전월세: ${allRents.length}건 → ${rentFile}`);
}

main().catch(e => { console.error('❌ Fatal:', e); process.exit(1); });
