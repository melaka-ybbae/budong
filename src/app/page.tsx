import { BarChart3, Calculator, MapPin } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import SearchBar from '@/components/search/SearchBar';

const features = [
  {
    icon: BarChart3,
    title: '실거래가 분석',
    description: '국토교통부 실거래가 데이터 기반으로 아파트 가격 추이와 전세가율을 한눈에 확인하세요.',
  },
  {
    icon: Calculator,
    title: '투자 시뮬레이션',
    description: '취득세, 양도세, 대출 이자까지 고려한 실질 수익률을 미리 계산해 보세요.',
  },
  {
    icon: MapPin,
    title: '지역 비교',
    description: '관심 지역의 평당가, 전세가율, 상승률을 비교하고 투자 적정성을 판단하세요.',
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="flex flex-col items-center justify-center gap-6 px-4 py-24 md:py-32 text-center">
        <div className="inline-flex items-center rounded-full border px-3 py-1 text-xs text-muted-foreground">
          🏠 실거래가 기반 투자 분석
        </div>
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
          내 아파트,{' '}
          <span className="text-blue-600">사도 될까?</span>
        </h1>
        <p className="max-w-lg text-muted-foreground text-lg">
          실거래가 데이터와 세금 계산을 기반으로
          <br />
          부동산 투자 수익률을 시뮬레이션하세요.
        </p>
        <SearchBar size="lg" />
      </section>

      {/* Features */}
      <section className="mx-auto grid max-w-5xl gap-6 px-4 pb-24 md:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.title} className="border-border/50 bg-card/50">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 mb-2">
                <feature.icon className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">{feature.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm leading-relaxed">
                {feature.description}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
