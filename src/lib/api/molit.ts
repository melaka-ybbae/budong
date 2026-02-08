/**
 * 국토교통부 실거래가 공개시스템 API 유틸
 * API Key: MOLIT_API_KEY (서버사이드에서만 사용)
 */

const MOLIT_BASE_URL = 'http://openapi.molit.go.kr';

interface MolitTradeParams {
  lawdCd: string; // 법정동 코드 (5자리)
  dealYmd: string; // 계약년월 (YYYYMM)
}

export async function fetchAptTrade({ lawdCd, dealYmd }: MolitTradeParams) {
  const apiKey = process.env.MOLIT_API_KEY;
  if (!apiKey) throw new Error('MOLIT_API_KEY is not set');

  const url = new URL('/OpenAPI_ToolInstall498/service/rest/RTMSDataSvcAptTradeDev/getRTMSDataSvcAptTradeDev', MOLIT_BASE_URL);
  url.searchParams.set('serviceKey', apiKey);
  url.searchParams.set('LAWD_CD', lawdCd);
  url.searchParams.set('DEAL_YMD', dealYmd);
  url.searchParams.set('pageNo', '1');
  url.searchParams.set('numOfRows', '1000');

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`MOLIT API error: ${res.status}`);

  return res.text(); // XML response
}

export async function fetchAptRent({ lawdCd, dealYmd }: MolitTradeParams) {
  const apiKey = process.env.MOLIT_API_KEY;
  if (!apiKey) throw new Error('MOLIT_API_KEY is not set');

  const url = new URL('/OpenAPI_ToolInstall498/service/rest/RTMSDataSvcAptRent/getRTMSDataSvcAptRent', MOLIT_BASE_URL);
  url.searchParams.set('serviceKey', apiKey);
  url.searchParams.set('LAWD_CD', lawdCd);
  url.searchParams.set('DEAL_YMD', dealYmd);
  url.searchParams.set('pageNo', '1');
  url.searchParams.set('numOfRows', '1000');

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`MOLIT API error: ${res.status}`);

  return res.text();
}
