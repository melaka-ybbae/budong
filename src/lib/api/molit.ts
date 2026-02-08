/**
 * 국토교통부 실거래가 API 클라이언트
 * Base: https://apis.data.go.kr
 */
import { parseStringPromise } from 'xml2js';
import type { MolitTradeItem, MolitRentItem, ParsedTrade, ParsedRent } from '@/types/apt';

const APT_TRADE_URL = 'https://apis.data.go.kr/1613000/RTMSDataSvcAptTradeDev/getRTMSDataSvcAptTradeDev';
const APT_RENT_URL = 'https://apis.data.go.kr/1613000/RTMSDataSvcAptRent/getRTMSDataSvcAptRent';

interface MolitParams {
  lawdCd: string;
  dealYmd: string;
  pageNo?: number;
  numOfRows?: number;
}

// Rate limiter
let lastRequestTime = 0;
const MIN_INTERVAL_MS = 700;

async function rateLimit() {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < MIN_INTERVAL_MS) {
    await new Promise(r => setTimeout(r, MIN_INTERVAL_MS - elapsed));
  }
  lastRequestTime = Date.now();
}

function getApiKey(): string {
  const key = process.env.MOLIT_API_KEY;
  if (!key) throw new Error('MOLIT_API_KEY is not set');
  return key;
}

async function fetchWithRetry(url: string, maxRetries = 3): Promise<string> {
  for (let i = 0; i < maxRetries; i++) {
    await rateLimit();
    try {
      const res = await fetch(url);
      if (!res.ok) {
        if (res.status === 429 || res.status >= 500) {
          await new Promise(r => setTimeout(r, 2000 * (i + 1)));
          continue;
        }
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      return await res.text();
    } catch (e) {
      if (i === maxRetries - 1) throw e;
      await new Promise(r => setTimeout(r, 2000 * (i + 1)));
    }
  }
  throw new Error('Max retries exceeded');
}

function buildUrl(baseUrl: string, params: MolitParams): string {
  const url = new URL(baseUrl);
  url.searchParams.set('serviceKey', getApiKey());
  url.searchParams.set('LAWD_CD', params.lawdCd);
  url.searchParams.set('DEAL_YMD', params.dealYmd);
  url.searchParams.set('pageNo', String(params.pageNo ?? 1));
  url.searchParams.set('numOfRows', String(params.numOfRows ?? 1000));
  return url.toString();
}

async function parseXml(xml: string): Promise<any> {
  return parseStringPromise(xml, { explicitArray: false, trim: true });
}

function parseAmount(val: string): number {
  return parseInt(val?.replace(/,/g, '').trim() || '0', 10) || 0;
}

// ── 매매 ──

export async function fetchAptTrades(params: MolitParams): Promise<{
  items: MolitTradeItem[];
  totalCount: number;
  resultCode: string;
  resultMsg: string;
}> {
  const url = buildUrl(APT_TRADE_URL, params);
  const xml = await fetchWithRetry(url);
  const parsed = await parseXml(xml);

  const header = parsed?.response?.header;
  const resultCode = header?.resultCode || '';
  const resultMsg = header?.resultMsg || '';

  if (resultCode !== '000') {
    return { items: [], totalCount: 0, resultCode, resultMsg };
  }

  const body = parsed?.response?.body;
  const totalCount = parseInt(body?.totalCount || '0', 10);
  const rawItems = body?.items?.item;

  if (!rawItems) return { items: [], totalCount: 0, resultCode, resultMsg };

  const items: MolitTradeItem[] = Array.isArray(rawItems) ? rawItems : [rawItems];
  return { items, totalCount, resultCode, resultMsg };
}

export function parseTradeItems(items: MolitTradeItem[]): ParsedTrade[] {
  return items.map(item => ({
    aptName: item.aptNm?.trim() || '',
    aptSeq: item.aptSeq?.trim() || '',
    dealAmount: parseAmount(item.dealAmount),
    dealDate: `${item.dealYear}-${String(item.dealMonth).padStart(2, '0')}-${String(item.dealDay).padStart(2, '0')}`,
    area: parseFloat(item.excluUseAr) || 0,
    floor: parseInt(item.floor, 10) || 0,
    buildYear: parseInt(item.buildYear, 10) || 0,
    dong: item.umdNm?.trim() || '',
    jibun: item.jibun?.trim() || '',
    lawdCode: item.sggCd?.trim() || '',
    dealType: item.dealingGbn?.trim(),
    canceled: item.cdealType?.trim() === 'O',
    roadName: item.roadNm?.trim(),
  }));
}

// ── 전월세 ──

export async function fetchAptRents(params: MolitParams): Promise<{
  items: MolitRentItem[];
  totalCount: number;
  resultCode: string;
  resultMsg: string;
}> {
  const url = buildUrl(APT_RENT_URL, params);
  const xml = await fetchWithRetry(url);
  const parsed = await parseXml(xml);

  const header = parsed?.response?.header;
  const resultCode = header?.resultCode || '';
  const resultMsg = header?.resultMsg || '';

  if (resultCode !== '000') {
    return { items: [], totalCount: 0, resultCode, resultMsg };
  }

  const body = parsed?.response?.body;
  const totalCount = parseInt(body?.totalCount || '0', 10);
  const rawItems = body?.items?.item;

  if (!rawItems) return { items: [], totalCount: 0, resultCode, resultMsg };

  const items: MolitRentItem[] = Array.isArray(rawItems) ? rawItems : [rawItems];
  return { items, totalCount, resultCode, resultMsg };
}

export function parseRentItems(items: MolitRentItem[]): ParsedRent[] {
  return items.map(item => {
    const monthlyRent = parseAmount(item.monthlyRent);
    return {
      aptName: item.aptNm?.trim() || '',
      aptSeq: item.aptSeq?.trim() || '',
      deposit: parseAmount(item.deposit),
      monthlyRent,
      rentType: monthlyRent > 0 ? '월세' as const : '전세' as const,
      dealDate: `${item.dealYear}-${String(item.dealMonth).padStart(2, '0')}-${String(item.dealDay).padStart(2, '0')}`,
      area: parseFloat(item.excluUseAr) || 0,
      floor: parseInt(item.floor, 10) || 0,
      buildYear: parseInt(item.buildYear, 10) || 0,
      dong: item.umdNm?.trim() || '',
      jibun: item.jibun?.trim() || '',
      lawdCode: item.sggCd?.trim() || '',
      contractType: item.contractType?.trim(),
      prevDeposit: item.preDeposit?.trim() ? parseAmount(item.preDeposit) : undefined,
      prevMonthlyRent: item.preMonthlyRent?.trim() ? parseAmount(item.preMonthlyRent) : undefined,
    };
  });
}
