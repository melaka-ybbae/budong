'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatPrice, formatPercent } from '@/lib/utils/format';
import type { SimulationResult as Result } from '@/types/simulate';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

interface Props {
  result: Result;
  label?: string;
}

function ValueText({ value, suffix = '만' }: { value: number; suffix?: string }) {
  const isPositive = value > 0;
  const isNegative = value < 0;
  return (
    <span className={`font-bold ${isPositive ? 'text-blue-600' : isNegative ? 'text-red-500' : ''}`}>
      {value > 0 ? '+' : ''}{formatPrice(value)}{suffix === '만' ? '' : suffix}
    </span>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const chartTooltipFormatter = (value: any) => formatPrice(Number(value));

export default function SimulationResult({ result, label }: Props) {
  const r = result;

  return (
    <div className="space-y-4">
      {/* 요약 */}
      <Card className={r.roi >= 0 ? 'border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/20' : 'border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-950/20'}>
        <CardContent className="pt-6 text-center space-y-2">
          {label && <p className="text-sm font-medium text-muted-foreground">{label}</p>}
          <div>
            <p className="text-sm text-muted-foreground">총 투자 수익률 (ROI)</p>
            <p className={`text-4xl font-black ${r.roi >= 0 ? 'text-blue-600' : 'text-red-500'}`}>
              {r.roi > 0 ? '+' : ''}{formatPercent(r.roi)}
            </p>
          </div>
          <div className="flex justify-center gap-6 text-sm">
            <div>
              <p className="text-muted-foreground">연평균 (CAGR)</p>
              <p className={`font-bold text-lg ${r.cagr >= 0 ? 'text-blue-600' : 'text-red-500'}`}>
                {r.cagr > 0 ? '+' : ''}{formatPercent(r.cagr)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">순수익</p>
              <p className={`font-bold text-lg ${r.netProfit >= 0 ? 'text-blue-600' : 'text-red-500'}`}>
                {r.netProfit > 0 ? '+' : ''}{formatPrice(r.netProfit)}
              </p>
            </div>
          </div>
          {r.monthlyPayment > 0 && (
            <p className="text-xs text-muted-foreground">월 상환액: {formatPrice(Math.round(r.monthlyPayment))}</p>
          )}
        </CardContent>
      </Card>

      {/* 상세 분석 */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* 취득 비용 */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">📥 취득 비용</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-1">
            <Row label="취득세" value={r.acquisitionTax} />
            <Row label="중개수수료" value={r.brokerageFee} />
            <Row label="법무사 비용" value={r.legalFee} />
            <Separator />
            <Row label="합계" value={r.totalAcquisitionCost} bold />
          </CardContent>
        </Card>

        {/* 보유 비용 */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">🏗️ 보유 비용 (연간)</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-1">
            <Row label="재산세" value={r.annualPropertyTax} />
            <Row label="종합부동산세" value={r.annualComprehensiveTax} />
            <Row label="대출이자" value={r.annualLoanInterest} />
            <Row label="관리비" value={r.annualMaintenance} />
            <Separator />
            <Row label="보유기간 총 비용" value={r.totalHoldingCost} bold />
          </CardContent>
        </Card>

        {/* 수익 */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">📈 수익</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-1">
            <Row label="임대 수익" value={r.rentalIncome} positive />
            <Row label="예상 매매차익" value={r.capitalGain} positive />
            <p className="text-xs text-muted-foreground">예상 매도가: {formatPrice(r.expectedSalePrice)}</p>
          </CardContent>
        </Card>

        {/* 매도 비용 */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">📤 매도 비용</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-1">
            <Row label="양도소득세" value={r.capitalGainsTax} />
            <Row label="중개수수료" value={r.saleBrokerageFee} />
            <Separator />
            <Row label="합계" value={r.totalSaleCost} bold />
          </CardContent>
        </Card>
      </div>

      {/* 최종 손익 계산서 */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">📊 최종 손익 계산서</CardTitle></CardHeader>
        <CardContent className="text-sm font-mono space-y-1">
          <PnlRow label="매매차익" value={r.capitalGain} />
          <PnlRow label="임대수익" value={r.rentalIncome} />
          <PnlRow label="취득비용" value={-r.totalAcquisitionCost} />
          <PnlRow label="보유비용" value={-r.totalHoldingCost} />
          <PnlRow label="매도비용" value={-r.totalSaleCost} />
          <Separator />
          <div className="flex justify-between font-bold text-base">
            <span>순수익</span>
            <ValueText value={r.netProfit} />
          </div>
        </CardContent>
      </Card>

      {/* 자산가치 변화 차트 */}
      {r.yearlyData.length > 1 && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">📉 연도별 자산가치 변화</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={r.yearlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" tickFormatter={v => `${v}년`} />
                <YAxis tickFormatter={v => `${Math.round(v / 10000)}억`} />
                <Tooltip formatter={chartTooltipFormatter} labelFormatter={v => `${v}년차`} />
                <Legend />
                <Area type="monotone" dataKey="assetValue" name="자산가치" stroke="#3b82f6" fill="#3b82f680" />
                <Area type="monotone" dataKey="remainingLoan" name="잔여 대출" stroke="#ef4444" fill="#ef444440" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* 연도별 현금흐름 차트 */}
      {r.yearlyData.length > 1 && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">💵 연도별 현금흐름</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={r.yearlyData.slice(1)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" tickFormatter={v => `${v}년`} />
                <YAxis tickFormatter={v => `${v}만`} />
                <Tooltip formatter={chartTooltipFormatter} labelFormatter={v => `${v}년차`} />
                <Legend />
                <Bar dataKey="income" name="수입" fill="#3b82f6" />
                <Bar dataKey="expense" name="지출" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Row({ label, value, bold, positive }: { label: string; value: number; bold?: boolean; positive?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? 'font-bold' : ''}`}>
      <span>{label}</span>
      <span className={positive && value > 0 ? 'text-blue-600' : ''}>{formatPrice(value)}</span>
    </div>
  );
}

function PnlRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <ValueText value={value} />
    </div>
  );
}
