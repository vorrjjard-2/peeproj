import { Suspense } from "react";
import { SearchBar } from "@/components/search-bar";
import { SearchResults } from "@/components/search-results";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="text-3xl font-bold mb-6">Search</h1>
      <div className="mb-6">
        <SearchBar defaultValue={q || ""} />
      </div>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
        <SearchResults />
      </Suspense>
    </div>
  );
}
