import { useRef, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, LoaderCircle, Pause, Play, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Artwork, PlayArtwork, SongCard, TrackRow } from './CatalogUI';
import { useMusicPlayer } from './MusicPlayerProvider';
import { discoveryOptions, uniqueTracks } from '@/lib/music/home';
import type { MusicTrack } from '@/lib/music/types';

export function HomeShelf({ title, eyebrow, children, artist = false }: { title: string; eyebrow?: string; children: ReactNode; artist?: boolean }) {
  const rail = useRef<HTMLDivElement>(null);
  const scroll = (direction: number) => rail.current?.scrollBy({ left: direction * rail.current.clientWidth * .8, behavior: 'smooth' });
  return <section className="home-section"><div className="home-section-heading"><div>{eyebrow && <p className="home-eyebrow">{eyebrow}</p>}<h2>{title}</h2></div><div className="home-shelf-controls"><Button variant="ghost" size="icon" aria-label={`Previous ${title}`} onClick={() => scroll(-1)}><ChevronLeft /></Button><Button variant="ghost" size="icon" aria-label={`More ${title}`} onClick={() => scroll(1)}><ChevronRight /></Button></div></div><div ref={rail} className={`music-shelf home-rail ${artist ? 'home-artist-rail' : ''}`}>{children}</div></section>;
}

export function QuickPick({ track, queue }: { track: MusicTrack; queue: MusicTrack[] }) {
  const player = useMusicPlayer();
  const active = player.currentTrack?.id === track.id && player.currentTrack.artistId === track.artistId;
  const busy = active && (player.isPlaying || player.isLoading);
  return <div className={`home-quick-pick ${active ? 'is-active' : ''}`}>
    <PlayArtwork track={track} queue={queue} />
    <span className="min-w-0 home-quick-text">
      <Link to="/song/$artistId/$songId" params={{ artistId: track.artistId, songId: track.id }} preload={false} className="home-quick-title">{track.title}</Link>
      <Link to="/artist/$artistId" params={{ artistId: track.artistId }} preload={false} className="home-quick-artist">{track.artist}</Link>
    </span>
    <Button variant="ghost" size="icon" className="home-quick-play" aria-label={`${busy ? 'Pause' : 'Play'} ${track.title}`} onClick={() => active ? player.toggle() : player.playTrack(track, queue)}>{active && player.isLoading ? <LoaderCircle className="motion-safe:animate-spin" /> : active && player.isPlaying ? <Pause /> : <Play />}</Button>
  </div>;
}

export function HomeCountdown({ tracks }: { tracks: MusicTrack[] }) {
  const player = useMusicPlayer();
  return <section className="home-section home-countdown"><div className="home-section-heading"><div><p className="home-eyebrow">Editor's selection</p><h2>The UgaTunes 10</h2></div><Button variant="outline" className="rounded-full" onClick={() => { const first = tracks[0]; if (first) player.playTrack(first, tracks); }}><Play className="size-4" />Play all</Button></div><ol className="home-chart-list" aria-label="UgaTunes editorial countdown">{tracks.map((track, index) => <li key={`${track.artistId}-${track.id}`}><span className="home-chart-rank">{String(index + 1).padStart(2, '0')}</span><TrackRow track={track} index={index} queue={tracks} /></li>)}</ol></section>;
}

export function HomeDiscovery({ initial }: { initial: MusicTrack[] }) {
  const client = useQueryClient();
  const [tracks, setTracks] = useState(initial);
  const [batch, setBatch] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const [more, setMore] = useState(true);
  const load = async () => {
    if (pending) return;
    setPending(true); setError(false);
    try {
      const next = await client.fetchQuery(discoveryOptions(batch));
      setTracks(previous => uniqueTracks([...previous, ...next.tracks]));
      setBatch(previous => previous + 1); setMore(next.more);
    } catch { setError(true); } finally { setPending(false); }
  };
  return <section id="explore" className="home-section home-discovery"><div className="home-section-heading"><div><p className="home-eyebrow">Beyond the familiar</p><h2>Keep discovering</h2></div><Shuffle className="size-5 text-muted-foreground" /></div><div className="home-discovery-grid">{tracks.map(track => <SongCard key={`${track.artistId}-${track.id}`} track={track} queue={tracks} />)}</div><div className="home-load-more" aria-live="polite">{error && <p role="alert">Songs couldn’t be loaded. Please try again.</p>}{more ? <Button variant="outline" disabled={pending} onClick={() => { void load(); }}>{pending ? <LoaderCircle className="motion-safe:animate-spin" /> : <ArrowDown />}{pending ? 'Loading songs…' : error ? 'Try again' : 'Discover more songs'}</Button> : <Button asChild variant="outline"><Link to="/artists" search={{ letter: 'All', q: '', page: 1 }}>Browse all artists<ArrowRight /></Link></Button>}</div></section>;
}