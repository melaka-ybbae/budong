'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPrice } from '@/lib/utils/format';
import type { SimulationInput } from '@/types/simulate';

interface Props {
  input: SimulationInput;
  onChange: (input: SimulationInput) => void;
}

export default function SimulationForm({ input, onChange }: Props) {
  const update = (partial: Partial<SimulationInput>) => {
    onChange({ ...input, ...partial });
  };

  const loanAmount = Math.max(input.purchasePrice - input.ownCapital, 0);

  return (
    <div className="space-y-4">
      {/* 매물 정보 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">🏠 매물 정보</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm">매매가: <span className="font-bold text-blue-600">{formatPrice(input.purchasePrice)}</span></Label>
            <Slider
              value={[input.purchasePrice]}
              onValueChange={([v]) => update({ purchasePrice: v })}
              min={5000} max={300000} step={1000}
              className="mt-2"
            />
            <Input
              type="number" value={input.purchasePrice}
              onChange={e => update({ purchasePrice: Number(e.target.value) || 0 })}
              className="mt-1" placeholder="만원"
            />
          </div>
          <div>
            <Label className="text-sm">전용면적 (㎡)</Label>
            <Input
              type="number" value={input.area || ''}
              onChange={e => update({ area: Number(e.target.value) || 0 })}
              placeholder="84"
            />
          </div>
        </CardContent>
      </Card>

      {/* 내 자금 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">💰 내 자금</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm">자기자본: <span className="font-bold">{formatPrice(input.ownCapital)}</span></Label>
            <Slider
              value={[input.ownCapital]}
              onValueChange={([v]) => update({ ownCapital: Math.min(v, input.purchasePrice) })}
              min={0} max={input.purchasePrice} step={1000}
              className="mt-2"
            />
          </div>
          <div className="rounded-md bg-muted p-3 text-sm">
            대출금액: <span className="font-bold">{formatPrice(loanAmount)}</span>
            <span className="text-muted-foreground ml-2">
              (LTV {input.purchasePrice > 0 ? Math.round(loanAmount / input.purchasePrice * 100) : 0}%)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-sm">대출금리 (%)</Label>
              <Input
                type="number" value={input.loanRate} step={0.1}
                onChange={e => update({ loanRate: Number(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label className="text-sm">대출기간 (년)</Label>
              <Input
                type="number" value={input.loanYears}
                onChange={e => update({ loanYears: Number(e.target.value) || 1 })}
              />
            </div>
          </div>
          <div>
            <Label className="text-sm">상환방식</Label>
            <Select value={input.repaymentMethod} onValueChange={(v: 'equalPrincipalInterest' | 'equalPrincipal') => update({ repaymentMethod: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="equalPrincipalInterest">원리금균등</SelectItem>
                <SelectItem value="equalPrincipal">원금균등</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* 투자 계획 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">📋 투자 계획</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm">보유 기간: <span className="font-bold">{input.holdingYears}년</span></Label>
            <Slider
              value={[input.holdingYears]}
              onValueChange={([v]) => update({ holdingYears: v })}
              min={1} max={10} step={1}
              className="mt-2"
            />
          </div>
          <div>
            <Label className="text-sm">예상 연간 상승률 (%)</Label>
            <Input
              type="number" value={input.expectedAppreciation} step={0.5}
              onChange={e => update({ expectedAppreciation: Number(e.target.value) || 0 })}
            />
          </div>
          <div>
            <Label className="text-sm">용도</Label>
            <Select value={input.purpose} onValueChange={(v: 'live' | 'jeonse' | 'monthly') => update({ purpose: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="live">실거주</SelectItem>
                <SelectItem value="jeonse">전세 놓기</SelectItem>
                <SelectItem value="monthly">월세 놓기</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {input.purpose === 'jeonse' && (
            <div>
              <Label className="text-sm">예상 전세금 (만원)</Label>
              <Input
                type="number" value={input.jeonseDeposit || ''}
                onChange={e => update({ jeonseDeposit: Number(e.target.value) || 0 })}
                placeholder="전세금"
              />
            </div>
          )}
          {input.purpose === 'monthly' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm">보증금 (만원)</Label>
                <Input
                  type="number" value={input.monthlyDeposit || ''}
                  onChange={e => update({ monthlyDeposit: Number(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label className="text-sm">월세 (만원)</Label>
                <Input
                  type="number" value={input.monthlyRent || ''}
                  onChange={e => update({ monthlyRent: Number(e.target.value) || 0 })}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 주택 수 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">🏘️ 보유 주택 수</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={String(input.ownedHouses)} onValueChange={v => update({ ownedHouses: Number(v) })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1주택 (이 매물 포함)</SelectItem>
              <SelectItem value="2">2주택</SelectItem>
              <SelectItem value="3">3주택 이상</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
    </div>
  );
}
