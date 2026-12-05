import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { searchOptions, musicHead } from '@/lib/music/catalog';
import { pageNumber } from '@/lib/music/types';
import { ArtistCard, CatalogError, MissingMusic, SearchForm, Section } from '@/components/music/CatalogUI';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/search')({
  validateSearch: (search: { q?: unknown; page?: unknown }) => ({
    q: typeof search.q === 'string' ? search.q : '',
    page: pageNumber(search.page),
  }),
  loaderDeps: ({ search }) => ({ q: search.q, page: search.page }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(searchOptions(deps.q, deps.page)),
  head: () => musicHead('Search music', 'Find artists and songs in the UgaTunes music collection.', undefined, '/search'),
  errorComponent: CatalogError,
  notFoundComponent: MissingMusic,
  component: SearchPage,
});

function SearchPage() {
  const { q, page } = Route.useSearch();
  const navigate = useNavigate({ from: '/search' });
  const { data } = useSuspenseQuery(searchOptions(q, page));
  return <>
    <h1 className="mb-6 text-3xl font-bold">Search</h1>
    <SearchForm key={q} value={q} onSearch={text => { void navigate({ search: { q: text, page: 1 } }); }} />
    {q.trim().length >= 2 && <>
      {data.artists.length > 0 && <Section title="Artists"><div className="music-shelf">{data.artists.map(artist => <ArtistCard key={artist.id} artist={artist} />)}</div></Section>}
      {data.songs.length > 0 && <Section title="Songs"><div className="divide-y divide-border">{data.songs.map(song => <div key={`${song.artistId}-${song.id}`} className="py-3"><Link to="/song/$artistId/$songId" params={{ artistId: song.artistId, songId: song.id }} preload={false} className="block w-fit max-w-full py-1 text-base font-semibold hover:text-primary hover:underline">{song.title}</Link><Link to="/artist/$artistId" params={{ artistId: song.artistId }} preload={false} className="block w-fit max-w-full py-1 text-sm text-muted-foreground hover:text-primary hover:underline">{song.artist}</Link></div>)}</div></Section>}
      {!data.artists.length && !data.songs.length && <p className="py-8 text-muted-foreground">No matches on this page.</p>}
      <div className="mt-6 flex items-center gap-4">
        <Button variant="outline" disabled={page <= 1} onClick={() => { void navigate({ search: { q, page: page - 1 } }); }}>Previous</Button>
        <span className="text-sm text-muted-foreground">Page {page}</span>
        <Button variant="outline" disabled={!data.more} onClick={() => { void navigate({ search: { q, page: page + 1 } }); }}>Next</Button>
      </div>
    </>}
  </>;
}