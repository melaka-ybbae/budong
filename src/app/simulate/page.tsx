'use client';

import { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SimulationForm from '@/components/simulate/SimulationForm';
import SimulationResult from '@/components/simulate/SimulationResult';
import { runSimulation } from '@/lib/simulate';
import type { SimulationInput } from '@/types/simulate';
import { Plus, X } from 'lucide-react';

function defaultInput(price?: number): SimulationInput {
  return {
    purchasePrice: price || 50000,
    area: 84,
    ownCapital: price ? Math.round(price * 0.3) : 15000,
    loanRate: 3.5,
    loanYears: 30,
    repaymentMethod: 'equalPrincipalInterest',
    holdingYears: 5,
    purpose: 'live',
    jeonseDeposit: price ? Math.round(price * 0.6) : 30000,
    monthlyDeposit: 5000,
    monthlyRent: 100,
    ownedHouses: 1,
    expectedAppreciation: 3,
  };
}

function SimulateContent() {
  const searchParams = useSearchParams();
  const priceParam = searchParams.get('price');
  const nameParam = searchParams.get('name');

  const initialPrice = priceParam ? Number(priceParam) : undefined;

  const [scenarios, setScenarios] = useState<SimulationInput[]>([defaultInput(initialPrice)]);
  const [activeTab, setActiveTab] = useState('0');

  const updateScenario = useCallback((index: number, input: SimulationInput) => {
    setScenarios(prev => {
      const next = [...prev];
      next[index] = input;
      return next;
    });
  }, []);

  const addScenario = () => {
    if (scenarios.length >= 3) return;
    setScenarios(prev => [...prev, { ...prev[prev.length - 1] }]);
    setActiveTab(String(scenarios.length));
  };

  const removeScenario = (index: number) => {
    if (scenarios.length <= 1) return;
    setScenarios(prev => prev.filter((_, i) => i !== index));
    setActiveTab('0');
  };

  const results = useMemo(() => scenarios.map(s => runSimulation(s)), [scenarios]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-10">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">💰 투자 시뮬레이터</h1>
        {nameParam && <p className="text-muted-foreground mt-1">{decodeURIComponent(nameParam)}</p>}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <TabsList>
            {scenarios.map((_, i) => (
              <TabsTrigger key={i} value={String(i)} className="relative">
                시나리오 {i + 1}
                {scenarios.length > 1 && activeTab === String(i) && (
                  <button
                    onClick={e => { e.stopPropagation(); removeScenario(i); }}
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-xs flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
          {scenarios.length < 3 && (
            <Button variant="outline" size="sm" onClick={addScenario}>
              <Plus className="w-4 h-4 mr-1" /> 시나리오 추가
            </Button>
          )}
        </div>

        {scenarios.map((input, i) => (
          <TabsContent key={i} value={String(i)}>
            <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
              <SimulationForm input={input} onChange={inp => updateScenario(i, inp)} />
              <SimulationResult result={results[i]} />
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* 시나리오 비교 (2개 이상일 때) */}
      {scenarios.length > 1 && (
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">📊 시나리오 비교</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {results.map((r, i) => (
              <SimulationResult key={i} result={r} label={`시나리오 ${i + 1}`} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SimulatePage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-32"><p>로딩 중...</p></div>}>
      <SimulateContent />
    </Suspense>
  );
}
