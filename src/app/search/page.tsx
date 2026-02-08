import SearchBar from '@/components/search/SearchBar';

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-2xl font-bold mb-6">아파트 검색</h1>
      <SearchBar />
      <div className="mt-8 text-center text-muted-foreground">
        검색 결과가 여기에 표시됩니다.
      </div>
    </div>
  );
}
