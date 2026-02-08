import type { SimulationInput, SimulationResult, YearlyData } from '@/types/simulate';
import {
  calculateAcquisitionTax,
  calculateCapitalGainsTax,
  calculatePropertyTax,
  calculateMonthlyPayment,
  calculateROI,
  calculateBrokerageFee,
  estimateMaintenanceFee,
  calculateJeonseIncome,
  calculateLocalPropertyTax,
} from '@/lib/utils/calculate';

export function runSimulation(input: SimulationInput): SimulationResult {
  const {
    purchasePrice, area, ownCapital, loanRate, loanYears,
    repaymentMethod, holdingYears, purpose, jeonseDeposit,
    monthlyDeposit, monthlyRent, ownedHouses, expectedAppreciation,
  } = input;

  const loanAmount = Math.max(purchasePrice - ownCapital, 0);

  // ── 취득 비용 ──
  const acquisitionTax = calculateAcquisitionTax(purchasePrice, ownedHouses);
  const brokerageFee = calculateBrokerageFee(purchasePrice);
  const legalFee = 50; // 50만원
  const totalAcquisitionCost = acquisitionTax + brokerageFee + legalFee;

  // ── 월 상환액 ──
  const mp = loanAmount > 0
    ? calculateMonthlyPayment(loanAmount, loanRate, loanYears)
    : 0;

  // ── 보유 비용 (연간) ──
  const annualPropertyTax = calculateLocalPropertyTax(purchasePrice);
  const annualComprehensiveTax = calculatePropertyTax(purchasePrice * 0.7, ownedHouses); // 공시가 ≈ 시가×0.7
  const annualLoanInterest = loanAmount > 0 ? Math.round(loanAmount * loanRate / 100) : 0;
  const annualMaintenance = purpose === 'live' ? estimateMaintenanceFee(area) * 12 : 0;
  const annualHoldingCost = annualPropertyTax + annualComprehensiveTax + annualLoanInterest + annualMaintenance;
  const totalHoldingCost = annualHoldingCost * holdingYears;

  // ── 수익 ──
  let annualRentalIncome = 0;
  if (purpose === 'jeonse') {
    annualRentalIncome = calculateJeonseIncome(jeonseDeposit);
  } else if (purpose === 'monthly') {
    annualRentalIncome = monthlyRent * 12;
  }
  const rentalIncome = annualRentalIncome * holdingYears;

  const expectedSalePrice = Math.round(purchasePrice * Math.pow(1 + expectedAppreciation / 100, holdingYears));
  const capitalGain = expectedSalePrice - purchasePrice;

  // ── 매도 비용 ──
  const capitalGainsTax = calculateCapitalGainsTax(purchasePrice, expectedSalePrice, holdingYears, ownedHouses);
  const saleBrokerageFee = calculateBrokerageFee(expectedSalePrice);
  const totalSaleCost = capitalGainsTax + saleBrokerageFee;

  // ── 순수익 ──
  const netProfit = capitalGain + rentalIncome - totalAcquisitionCost - totalHoldingCost - totalSaleCost;
  const totalInvested = ownCapital + totalAcquisitionCost;
  const roi = calculateROI(totalInvested, netProfit);
  const cagr = totalInvested > 0 && holdingYears > 0
    ? Math.round((Math.pow((totalInvested + netProfit) / totalInvested, 1 / holdingYears) - 1) * 10000) / 100
    : 0;

  // ── 연도별 데이터 ──
  const yearlyData: YearlyData[] = [];
  let remainingLoan = loanAmount;
  const annualPrincipal = loanAmount > 0 ? (mp * 12 - annualLoanInterest) : 0;

  for (let y = 0; y <= holdingYears; y++) {
    const assetValue = Math.round(purchasePrice * Math.pow(1 + expectedAppreciation / 100, y));
    yearlyData.push({
      year: y,
      assetValue,
      remainingLoan: Math.round(Math.max(remainingLoan, 0)),
      income: y === 0 ? 0 : annualRentalIncome,
      expense: y === 0 ? totalAcquisitionCost : annualHoldingCost,
    });
    if (y > 0 && loanAmount > 0) {
      // Rough remaining loan calc
      remainingLoan -= annualPrincipal > 0 ? annualPrincipal : (loanAmount / loanYears);
    }
  }

  return {
    roi, cagr, netProfit,
    acquisitionTax, brokerageFee, legalFee, totalAcquisitionCost,
    annualPropertyTax, annualComprehensiveTax, annualLoanInterest,
    annualMaintenance, totalHoldingCost,
    rentalIncome, capitalGain, expectedSalePrice,
    capitalGainsTax, saleBrokerageFee, totalSaleCost,
    yearlyData,
    monthlyPayment: Math.round(mp * 100) / 100,
  };
}
