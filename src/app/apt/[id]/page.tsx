import BasicInfo from '@/components/apt/BasicInfo';
import PriceChart from '@/components/apt/PriceChart';
import JeonseRatio from '@/components/apt/JeonseRatio';

export default async function AptDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-2xl font-bold mb-6">단지 분석 리포트 #{id}</h1>
      <div className="grid gap-6">
        <BasicInfo />
        <PriceChart />
        <JeonseRatio />
      </div>
    </div>
  );
}
