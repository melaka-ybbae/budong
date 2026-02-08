import * as path from 'path';
import { config } from 'dotenv';
config({ path: path.resolve(__dirname, '..', '.env.local') });

import { parseStringPromise } from 'xml2js';

async function test() {
  const API_KEY = process.env.MOLIT_API_KEY!;
  console.log('🔑 API Key:', API_KEY.substring(0, 10) + '...');

  // 매매 - 강남구 202512
  const tradeUrl = `https://apis.data.go.kr/1613000/RTMSDataSvcAptTradeDev/getRTMSDataSvcAptTradeDev?serviceKey=${encodeURIComponent(API_KEY)}&LAWD_CD=11680&DEAL_YMD=202512&pageNo=1&numOfRows=5`;

  console.log('\n📡 매매 API (강남구 2025.12)...');
  const res = await fetch(tradeUrl);
  const xml = await res.text();
  const parsed = await parseStringPromise(xml, { explicitArray: false, trim: true });
  const header = parsed?.response?.header;
  console.log('Result:', header?.resultCode, header?.resultMsg);

  if (header?.resultCode === '000') {
    const items = parsed?.response?.body?.items?.item;
    const arr = Array.isArray(items) ? items : items ? [items] : [];
    console.log(`총 ${parsed?.response?.body?.totalCount}건 중 ${arr.length}건 샘플:`);
    arr.forEach((item: any, i: number) => {
      console.log(`  [${i + 1}] ${item.aptNm} | ${item.dealAmount}만원 | ${item.excluUseAr}㎡ | ${item.floor}층 | ${item.umdNm} | ${item.dealYear}.${item.dealMonth}.${item.dealDay}`);
    });
  }

  // 전월세
  const rentUrl = `https://apis.data.go.kr/1613000/RTMSDataSvcAptRent/getRTMSDataSvcAptRent?serviceKey=${encodeURIComponent(API_KEY)}&LAWD_CD=11680&DEAL_YMD=202512&pageNo=1&numOfRows=5`;

  console.log('\n📡 전월세 API (강남구 2025.12)...');
  const rentRes = await fetch(rentUrl);
  const rentXml = await rentRes.text();
  const rentParsed = await parseStringPromise(rentXml, { explicitArray: false, trim: true });
  const rentHeader = rentParsed?.response?.header;
  console.log('Result:', rentHeader?.resultCode, rentHeader?.resultMsg);

  if (rentHeader?.resultCode === '000') {
    const items = rentParsed?.response?.body?.items?.item;
    const arr = Array.isArray(items) ? items : items ? [items] : [];
    console.log(`총 ${rentParsed?.response?.body?.totalCount}건 중 ${arr.length}건 샘플:`);
    arr.forEach((item: any, i: number) => {
      const monthly = parseInt(item.monthlyRent?.replace(/,/g, '') || '0');
      const type = monthly > 0 ? '월세' : '전세';
      console.log(`  [${i + 1}] ${item.aptNm} | ${type} | 보증금 ${item.deposit}만원 | 월세 ${item.monthlyRent}만원 | ${item.excluUseAr}㎡ | ${item.umdNm}`);
    });
  }

  console.log('\n✅ API 테스트 완료!');
}

test().catch(e => console.error('❌', e));
