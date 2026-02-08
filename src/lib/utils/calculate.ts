/**
 * 부동산 투자 계산 유틸리티
 * 금액 단위: 만원
 */

/**
 * 취득세 계산
 * @param price 매매가 (만원)
 * @param ownedHouses 현재 보유 주택 수 (취득 후 기준)
 * @returns 취득세 (만원)
 */
export function calculateAcquisitionTax(price: number, ownedHouses: number): number {
  // 만원 → 원 변환
  const priceWon = price * 10000;
  let rate: number;

  if (ownedHouses <= 1) {
    // 1주택: 매매가에 따라 1~3%
    if (priceWon <= 600000000) {
      // 6억 이하: 1%
      rate = 0.01;
    } else if (priceWon <= 900000000) {
      // 6억~9억: (매매가 * 2/3억 - 3) / 100
      rate = (priceWon * 2 / 300000000 - 3) / 100;
    } else {
      // 9억 초과: 3%
      rate = 0.03;
    }
  } else if (ownedHouses === 2) {
    // 2주택: 8% (조정대상지역)
    rate = 0.08;
  } else {
    // 3주택 이상: 12% (조정대상지역)
    rate = 0.12;
  }

  // 취득세 + 지방교육세(0.1~0.4%) + 농특세(0.2%)
  const acquisitionTax = priceWon * rate;
  const localEducationTax = acquisitionTax * 0.1;
  const farmlandTax = priceWon * 0.002;

  return Math.round((acquisitionTax + localEducationTax + farmlandTax) / 10000);
}

/**
 * 양도소득세 계산 (간이)
 * @param purchasePrice 취득가 (만원)
 * @param salePrice 양도가 (만원)
 * @param holdingYears 보유기간 (년)
 * @param ownedHouses 보유 주택 수
 * @returns 양도소득세 (만원)
 */
export function calculateCapitalGainsTax(
  purchasePrice: number,
  salePrice: number,
  holdingYears: number,
  ownedHouses: number
): number {
  const gain = salePrice - purchasePrice;
  if (gain <= 0) return 0;

  const gainWon = gain * 10000;

  // 1주택 비과세 (9억 이하, 2년 이상 보유)
  if (ownedHouses === 1 && holdingYears >= 2 && salePrice * 10000 <= 1200000000) {
    return 0;
  }

  // 장기보유특별공제 (1주택)
  let longTermDeduction = 0;
  if (ownedHouses === 1 && holdingYears >= 3) {
    // 연 8%, 최대 80% (10년)
    longTermDeduction = Math.min(holdingYears * 0.08, 0.8);
  } else if (holdingYears >= 3) {
    // 다주택: 연 2%, 최대 30% (15년)
    longTermDeduction = Math.min(holdingYears * 0.02, 0.3);
  }

  const taxableGain = gainWon * (1 - longTermDeduction);

  // 기본공제 250만원
  const afterDeduction = Math.max(taxableGain - 2500000, 0);

  // 누진세율 적용
  let tax: number;
  if (afterDeduction <= 14000000) {
    tax = afterDeduction * 0.06;
  } else if (afterDeduction <= 50000000) {
    tax = 840000 + (afterDeduction - 14000000) * 0.15;
  } else if (afterDeduction <= 88000000) {
    tax = 6240000 + (afterDeduction - 50000000) * 0.24;
  } else if (afterDeduction <= 150000000) {
    tax = 15360000 + (afterDeduction - 88000000) * 0.35;
  } else if (afterDeduction <= 300000000) {
    tax = 37060000 + (afterDeduction - 150000000) * 0.38;
  } else if (afterDeduction <= 500000000) {
    tax = 94060000 + (afterDeduction - 300000000) * 0.40;
  } else if (afterDeduction <= 1000000000) {
    tax = 174060000 + (afterDeduction - 500000000) * 0.42;
  } else {
    tax = 384060000 + (afterDeduction - 1000000000) * 0.45;
  }

  // 다주택 중과 (2주택: +20%, 3주택: +30%)
  if (ownedHouses === 2) {
    tax *= 1.2;
  } else if (ownedHouses >= 3) {
    tax *= 1.3;
  }

  // 지방소득세 10%
  tax *= 1.1;

  return Math.round(tax / 10000);
}

/**
 * 종합부동산세 계산 (간이, 연간)
 * @param marketPrice 공시가격 (만원)
 * @param ownedHouses 보유 주택 수
 * @returns 연간 종부세 (만원)
 */
export function calculatePropertyTax(marketPrice: number, ownedHouses: number): number {
  const priceWon = marketPrice * 10000;

  // 공정시장가액비율 60%
  const fairMarketValue = priceWon * 0.6;

  // 기본공제: 1주택 12억, 다주택 9억
  const deduction = ownedHouses === 1 ? 1200000000 : 900000000;
  const taxBase = Math.max(fairMarketValue - deduction, 0);

  if (taxBase <= 0) return 0;

  // 세율 (1주택 기준)
  let tax: number;
  if (ownedHouses <= 1) {
    if (taxBase <= 300000000) {
      tax = taxBase * 0.005;
    } else if (taxBase <= 600000000) {
      tax = 1500000 + (taxBase - 300000000) * 0.007;
    } else if (taxBase <= 1200000000) {
      tax = 3600000 + (taxBase - 600000000) * 0.01;
    } else {
      tax = 9600000 + (taxBase - 1200000000) * 0.014;
    }
  } else {
    // 다주택
    if (taxBase <= 300000000) {
      tax = taxBase * 0.005;
    } else if (taxBase <= 600000000) {
      tax = 1500000 + (taxBase - 300000000) * 0.007;
    } else if (taxBase <= 1200000000) {
      tax = 3600000 + (taxBase - 600000000) * 0.01;
    } else if (taxBase <= 5000000000) {
      tax = 9600000 + (taxBase - 1200000000) * 0.02;
    } else {
      tax = 85600000 + (taxBase - 5000000000) * 0.027;
    }
  }

  // 농어촌특별세 20%
  tax *= 1.2;

  return Math.round(tax / 10000);
}

/**
 * 원리금균등상환 월 상환액 계산
 * @param principal 대출원금 (만원)
 * @param annualRate 연이율 (%)
 * @param years 대출기간 (년)
 * @returns 월 상환액 (만원)
 */
export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  years: number
): number {
  if (principal <= 0 || annualRate <= 0 || years <= 0) return 0;

  const monthlyRate = annualRate / 100 / 12;
  const totalMonths = years * 12;

  const payment =
    (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
    (Math.pow(1 + monthlyRate, totalMonths) - 1);

  return Math.round(payment * 100) / 100;
}

/**
 * 대출 총 이자 계산
 */
export function calculateTotalInterest(
  principal: number,
  annualRate: number,
  years: number
): number {
  const monthlyPayment = calculateMonthlyPayment(principal, annualRate, years);
  const totalPayment = monthlyPayment * years * 12;
  return Math.round(totalPayment - principal);
}

/**
 * 총 투자수익률 계산
 */
export function calculateROI(
  ownCapital: number,
  netProfit: number
): number {
  if (ownCapital <= 0) return 0;
  return Math.round((netProfit / ownCapital) * 10000) / 100;
}

/**
 * 연환산 수익률 (CAGR)
 */
export function calculateAnnualizedROI(
  ownCapital: number,
  finalValue: number,
  years: number
): number {
  if (ownCapital <= 0 || years <= 0) return 0;
  const cagr = (Math.pow(finalValue / ownCapital, 1 / years) - 1) * 100;
  return Math.round(cagr * 100) / 100;
}

/**
 * 중개수수료 계산 (매매 기준, 만원)
 */
export function calculateBrokerageFee(price: number): number {
  const won = price * 10000;
  let rate: number;
  let cap: number;

  if (won < 50000000) {
    rate = 0.006; cap = 250000;
  } else if (won < 200000000) {
    rate = 0.005; cap = 800000;
  } else if (won < 600000000) {
    rate = 0.004; cap = Infinity;
  } else if (won < 900000000) {
    rate = 0.005; cap = Infinity;
  } else {
    rate = 0.009; cap = Infinity;
  }

  return Math.round(Math.min(won * rate, cap) / 10000);
}

/**
 * 관리비 추정 (월, 만원) — 전용면적 ㎡ 기준
 */
export function estimateMaintenanceFee(areaSqm: number): number {
  const pyeong = areaSqm / 3.3058;
  return Math.round(pyeong * 1.5);
}

/**
 * 전세 운용수익 계산 (연간, 만원)
 * @param jeonseDeposit 전세금 (만원)
 * @param depositRate 예금금리 (%, 기본 3.0)
 */
export function calculateJeonseIncome(jeonseDeposit: number, depositRate: number = 3.0): number {
  return Math.round(jeonseDeposit * depositRate / 100);
}

/**
 * 월세 수익률 (연간, %)
 */
export function calculateMonthlyRentYield(
  monthlyRent: number,
  deposit: number,
  purchasePrice: number
): number {
  if (purchasePrice <= 0) return 0;
  const annualRent = monthlyRent * 12;
  const invested = purchasePrice - deposit;
  if (invested <= 0) return 0;
  return Math.round((annualRent / invested) * 10000) / 100;
}

/**
 * 재산세 추정 (연간, 만원) — 공시가 ≈ 시가 × 0.7
 */
export function calculateLocalPropertyTax(price: number): number {
  const assessed = price * 10000 * 0.7; // 공시가
  const taxBase = assessed * 0.6; // 과세표준 (공정시장가액비율 60%)
  let tax: number;
  if (taxBase <= 60000000) {
    tax = taxBase * 0.001;
  } else if (taxBase <= 150000000) {
    tax = 60000 + (taxBase - 60000000) * 0.0015;
  } else if (taxBase <= 300000000) {
    tax = 195000 + (taxBase - 150000000) * 0.0025;
  } else {
    tax = 570000 + (taxBase - 300000000) * 0.004;
  }
  // 도시지역분 0.14%, 지방교육세 20%
  tax = tax * 1.2 + assessed * 0.0014;
  return Math.round(tax / 10000);
}

/**
 * 원금균등상환 월 상환액 (n번째 달)
 */
export function calculateEqualPrincipalPayment(
  principal: number,
  annualRate: number,
  years: number,
  month: number
): { payment: number; principalPart: number; interestPart: number } {
  const totalMonths = years * 12;
  const monthlyRate = annualRate / 100 / 12;
  const principalPart = principal / totalMonths;
  const remaining = principal - principalPart * (month - 1);
  const interestPart = remaining * monthlyRate;
  return {
    payment: Math.round((principalPart + interestPart) * 100) / 100,
    principalPart: Math.round(principalPart * 100) / 100,
    interestPart: Math.round(interestPart * 100) / 100,
  };
}

/**
 * 전세가율 계산
 */
export function calculateJeonseRatio(
  jeonsePrice: number,
  tradePrice: number
): number {
  if (tradePrice <= 0) return 0;
  return Math.round((jeonsePrice / tradePrice) * 10000) / 100;
}
