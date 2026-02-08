import CompareCard from '@/components/compare/CompareCard';

export default function ComparePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-2xl font-bold mb-6">지역 비교</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <CompareCard />
        <CompareCard />
      </div>
    </div>
  );
}
