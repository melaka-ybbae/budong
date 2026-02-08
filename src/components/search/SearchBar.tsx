'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SearchBar({ size = 'default' }: { size?: 'default' | 'lg' }) {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const isLg = size === 'lg';

  return (
    <form onSubmit={handleSearch} className="flex w-full max-w-xl gap-2">
      <div className="relative flex-1">
        <Search className={`absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground ${isLg ? 'h-5 w-5' : 'h-4 w-4'}`} />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="아파트 이름을 검색하세요 (예: 래미안, 아크로)"
          className={`${isLg ? 'h-12 pl-11 text-base' : 'pl-10'}`}
        />
      </div>
      <Button type="submit" className={`${isLg ? 'h-12 px-6' : ''} bg-blue-600 hover:bg-blue-700`}>
        검색
      </Button>
    </form>
  );
}
