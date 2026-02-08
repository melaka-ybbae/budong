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
  deal_amount: number; // 만원 단위
  area: number; // 전용면적 (㎡)
  floor: number;
  created_at: string;
}

export interface RentHistory {
  id: number;
  complex_id: number;
  deal_date: string;
  rent_type: '전세' | '월세';
  deposit: number; // 보증금 (만원)
  monthly_rent: number; // 월세 (만원)
  area: number;
  floor: number;
  created_at: string;
}

export interface SearchResult {
  complex: AptComplex;
  latest_trade?: TradeHistory;
  latest_rent?: RentHistory;
}
