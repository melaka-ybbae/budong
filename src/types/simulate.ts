export interface SimulationInput {
  purchasePrice: number; // 매매가 (만원)
  jeonsePrice: number; // 전세가 (만원)
  ownCapital: number; // 자기자본 (만원)
  loanAmount: number; // 대출금 (만원)
  loanRate: number; // 대출 이율 (%)
  loanYears: number; // 대출 기간 (년)
  holdingYears: number; // 보유 기간 (년)
  expectedAppreciation: number; // 예상 상승률 (연 %)
  ownedHouses: number; // 보유 주택 수 (취득세 계산용)
}

export interface SimulationResult {
  // 매입 비용
  acquisitionTax: number; // 취득세
  totalPurchaseCost: number; // 총 매입 비용

  // 보유 비용
  monthlyLoanPayment: number; // 월 대출 상환액
  totalLoanInterest: number; // 총 대출 이자
  totalPropertyTax: number; // 종합부동산세 합계

  // 매도 시
  expectedSalePrice: number; // 예상 매도가
  capitalGainsTax: number; // 양도소득세
  netProfit: number; // 순수익
  roi: number; // 투자수익률 (%)
  annualizedRoi: number; // 연환산 수익률 (%)
}

export interface LoanScheduleItem {
  month: number;
  principal: number;
  interest: number;
  payment: number;
  remainingBalance: number;
}
