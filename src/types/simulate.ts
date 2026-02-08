export interface SimulationInput {
  // 매물 정보
  purchasePrice: number; // 매매가 (만원)
  area: number; // 전용면적 (㎡)

  // 내 자금
  ownCapital: number; // 자기자본 (만원)
  loanRate: number; // 대출금리 (%)
  loanYears: number; // 대출기간 (년)
  repaymentMethod: 'equalPrincipalInterest' | 'equalPrincipal'; // 상환방식

  // 투자 계획
  holdingYears: number; // 보유기간 (년)
  purpose: 'live' | 'jeonse' | 'monthly'; // 용도
  jeonseDeposit: number; // 전세 보증금 (만원)
  monthlyDeposit: number; // 월세 보증금 (만원)
  monthlyRent: number; // 월세 (만원)

  // 주택 수
  ownedHouses: number; // 보유 주택 수

  // 예상 상승률
  expectedAppreciation: number; // 연 %
}

export interface SimulationResult {
  // 요약
  roi: number;
  cagr: number;
  netProfit: number;

  // 취득 비용
  acquisitionTax: number;
  brokerageFee: number;
  legalFee: number;
  totalAcquisitionCost: number;

  // 보유 비용 (연간)
  annualPropertyTax: number;
  annualComprehensiveTax: number;
  annualLoanInterest: number;
  annualMaintenance: number;
  totalHoldingCost: number;

  // 수익
  rentalIncome: number; // 보유기간 총 임대수익
  capitalGain: number; // 매매차익
  expectedSalePrice: number;

  // 매도 비용
  capitalGainsTax: number;
  saleBrokerageFee: number;
  totalSaleCost: number;

  // 연도별 데이터 (차트용)
  yearlyData: YearlyData[];

  // 월 상환액
  monthlyPayment: number;
}

export interface YearlyData {
  year: number;
  assetValue: number; // 추정 매매가
  remainingLoan: number; // 잔여 대출금
  income: number; // 해당 연도 수입 (임대)
  expense: number; // 해당 연도 지출 (대출+세금+관리비)
}
