export interface AptComplex {
  id: number;
  complex_name: string;
  address: string;
  dong?: string;
  jibun?: string;
  built_year?: number;
  total_units?: number;
  floor_area_ratio?: number;
  building_coverage_ratio?: number;
  lat?: number;
  lng?: number;
  created_at: string;
  updated_at: string;
}

export interface TradeHistory {
  id: number;
  complex_id: number;
  deal_date: string;
  deal_amount: number;
  area: number;
  floor: number;
  created_at: string;
}

export interface RentHistory {
  id: number;
  complex_id: number;
  deal_date: string;
  rent_type: '전세' | '월세';
  deposit: number;
  monthly_rent: number;
  area: number;
  floor: number;
  created_at: string;
}

export interface SearchResult {
  complex: AptComplex;
  latest_trade?: TradeHistory;
  latest_rent?: RentHistory;
}

// ── 국토부 API 원시 응답 타입 (apis.data.go.kr) ──

export interface MolitTradeItem {
  aptDong: string;
  aptNm: string;
  aptSeq: string;
  bonbun: string;
  bubun: string;
  buildYear: string;
  buyerGbn: string;
  cdealDay: string;
  cdealType: string;
  dealAmount: string;
  dealDay: string;
  dealMonth: string;
  dealYear: string;
  dealingGbn: string;
  estateAgentSggNm: string;
  excluUseAr: string;
  floor: string;
  jibun: string;
  landCd: string;
  landLeaseholdGbn: string;
  rgstDate: string;
  roadNm: string;
  sggCd: string;
  slerGbn: string;
  umdCd: string;
  umdNm: string;
}

export interface MolitRentItem {
  aptNm: string;
  aptSeq: string;
  buildYear: string;
  contractTerm: string;
  contractType: string;
  dealDay: string;
  dealMonth: string;
  dealYear: string;
  deposit: string;
  excluUseAr: string;
  floor: string;
  jibun: string;
  monthlyRent: string;
  preDeposit: string;
  preMonthlyRent: string;
  sggCd: string;
  umdNm: string;
  useRRRight: string;
}

// ── 파싱된 거래 데이터 타입 ──

export interface ParsedTrade {
  aptName: string;
  aptSeq: string;
  dealAmount: number;
  dealDate: string;
  area: number;
  floor: number;
  buildYear: number;
  dong: string;
  jibun: string;
  lawdCode: string;
  dealType?: string;
  canceled?: boolean;
  roadName?: string;
}

export interface ParsedRent {
  aptName: string;
  aptSeq: string;
  deposit: number;
  monthlyRent: number;
  rentType: '전세' | '월세';
  dealDate: string;
  area: number;
  floor: number;
  buildYear: number;
  dong: string;
  jibun: string;
  lawdCode: string;
  contractType?: string;
  prevDeposit?: number;
  prevMonthlyRent?: number;
}
