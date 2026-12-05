import { createContext, useContext, useRef, useState, useEffect, useCallback, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Play, Pause, SkipBack, SkipForward, VolumeX, ListMusic, X, Shuffle, Repeat, Repeat1, LoaderCircle, ChevronDown, AudioLines, Music2, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Content as DialogSurface } from '@radix-ui/react-dialog';
import { Dialog, DialogPortal, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import type { MusicTrack } from '@/lib/music/types';
import { DownloadButton } from './DownloadButton';
export type { MusicTrack };
interface Player {
 queue: MusicTrack[]; currentTrack: MusicTrack | undefined; isPlaying: boolean; isLoading: boolean;
 time: number; duration: number; error: string;
 playTrack: (track: MusicTrack, queue?: MusicTrack[]) => void; addToQueue: (track: MusicTrack) => void;
 toggle: () => void; next: () => void; previous: () => void; seek: (time: number) => void; close: () => void;
 shuffle: boolean; setShuffle: (value: boolean) => void; repeat: boolean; setRepeat: (value: boolean) => void;
 volume: number; setVolume: (value: number) => void;
 playbackRate: number; setPlaybackRate: (value: number) => void;
}
const Context = createContext<Player | null>(null);
export function useMusicPlayer() {
 const player = useContext(Context);
 if (!player) throw new Error('Player is unavailable');
 return player;
}
export function MusicPlayerProvider({ children }: { children: ReactNode }) {
 const ref = useRef<HTMLAudioElement>(null);
 const [queue, setQueue] = useState<MusicTrack[]>([]);
 const [index, setIndex] = useState(-1);
 const [selection, setSelection] = useState(0);
 const [isPlaying, setPlaying] = useState(false);
 const [isLoading, setLoading] = useState(false);
 const [time, setTime] = useState(0);
 const [duration, setDuration] = useState(0);
 const [error, setError] = useState('');
 const [volume, setVolumeState] = useState(1);
 const [shuffle, setShuffleState] = useState(false);
 const [repeat, setRepeat] = useState(false);
 const [playbackRate, setPlaybackRateState] = useState(1);
 const wantsPlayback = useRef(false);
 const request = useRef(0);
 const history = useRef<number[]>([]);
 const shuffled = useRef(new Set<number>());
 const currentTrack = queue[index];
 const fail = useCallback(() => {
  wantsPlayback.current = false;
  setError('This audio is unavailable. Try another song.');
  setPlaying(false);
  setLoading(false);
 }, []);
 const start = useCallback(() => {
  const audio = ref.current;
  if (!audio?.getAttribute('src')) return;
  const attempt = ++request.current;
  wantsPlayback.current = true;
  setError('');
  setLoading(audio.readyState < 3);
  void audio.play().then(() => {
   if (attempt === request.current && wantsPlayback.current && audio.readyState >= 3) setLoading(false);
  }).catch((cause: unknown) => {
   if (attempt !== request.current || !wantsPlayback.current) return;
   if (cause instanceof DOMException && cause.name === 'AbortError') return;
   fail();
  });
 }, [fail]);
 const select = useCallback((tracks: MusicTrack[], selected: number) => {
  if (!tracks[selected]?.audioUrl) return;
  ++request.current;
  wantsPlayback.current = false;
  ref.current?.pause();
  wantsPlayback.current = true;
  setError(''); setTime(0); setDuration(0); setPlaying(false); setLoading(true);
  setQueue(tracks); setIndex(selected); setSelection(value => value + 1);
 }, []);
 const playTrack = useCallback((track: MusicTrack, list?: MusicTrack[]) => {
  const tracks = (list ?? [track]).filter(song => song.audioUrl);
  const selected = tracks.findIndex(song => song.id === track.id && song.artistId === track.artistId);
  if (selected < 0) return;
  history.current = [];
  shuffled.current = new Set([selected]);
  select(tracks, selected);
 }, [select]);
 const advance = () => {
  if (!currentTrack || !queue.length) return;
  let selected = index + 1;
  if (shuffle) {
   let candidates = queue.map((_, i) => i).filter(i => i !== index && !shuffled.current.has(i));
   if (!candidates.length) {
    shuffled.current = new Set([index]);
    candidates = queue.map((_, i) => i).filter(i => i !== index);
   }
   selected = candidates[Math.floor(Math.random() * candidates.length)] ?? index;
  } else if (selected >= queue.length) {
   selected = 0;
  }
  history.current.push(index);
  shuffled.current.add(selected);
  select(queue, selected);
 };
 const previous = () => {
  if (!currentTrack) return;
  if ((ref.current?.currentTime ?? 0) > 3) { seek(0); return; }
  const selected = shuffle ? (history.current.pop() ?? index) : (index - 1 + queue.length) % queue.length;
  select(queue, selected);
 };
 const toggle = () => {
  const audio = ref.current;
  if (!audio || !currentTrack) return;
  if (wantsPlayback.current || !audio.paused) {
   wantsPlayback.current = false; ++request.current;
   audio.pause(); setPlaying(false); setLoading(false);
  } else start();
 };
 const seek = (value: number) => {
  const audio = ref.current;
  if (!audio || !Number.isFinite(value) || !Number.isFinite(duration) || duration <= 0) return;
  const target = Math.max(0, Math.min(value, duration));
  audio.currentTime = target; setTime(target);
 };
 const close = () => {
  wantsPlayback.current = false; ++request.current;
  const audio = ref.current;
  if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); }
  setQueue([]); setIndex(-1); setPlaying(false); setLoading(false); setTime(0); setDuration(0); setError('');
  history.current = []; shuffled.current.clear();
 };
 const setShuffle = (value: boolean) => {
  history.current = []; shuffled.current = new Set([index]); setShuffleState(value);
 };
 const setVolume = (value: number) => { if (Number.isFinite(value)) setVolumeState(Math.max(0, Math.min(1, value))); };
 const setPlaybackRate = (value: number) => { if ([.5, .75, 1, 1.25, 1.5, 2].includes(value)) setPlaybackRateState(value); };
 useEffect(() => {
  const audio = ref.current;
  if (!audio || !currentTrack || !wantsPlayback.current) return;
  audio.load(); audio.playbackRate = playbackRate; start();
 }, [currentTrack?.audioUrl, selection, start]);
 // A loudness taper makes each slider step audible instead of crowding the loud end.
 useEffect(() => { if (ref.current) ref.current.volume = volume ** 2; }, [volume]);
 useEffect(() => { if (ref.current) ref.current.playbackRate = playbackRate; }, [playbackRate]);
 return <Context.Provider value={{ queue, currentTrack, isPlaying, isLoading, time, duration, error, playTrack,
  addToQueue: track => { if (track.audioUrl) setQueue(tracks => [...tracks, track]); },
  toggle, next: () => advance(), previous, seek, close, shuffle, setShuffle, repeat, setRepeat, volume, setVolume, playbackRate, setPlaybackRate }}>
  {children}
  <audio ref={ref} src={currentTrack?.audioUrl} preload="none"
   onPlay={() => { if (wantsPlayback.current) setPlaying(true); }}
   onPlaying={() => { if (wantsPlayback.current) { setPlaying(true); setLoading(false); } }}
   onPause={() => setPlaying(false)}
   onWaiting={() => { if (wantsPlayback.current) setLoading(true); }}
   onSeeking={event => { if (wantsPlayback.current) setLoading(event.currentTarget.readyState < 3); }}
   onSeeked={event => { if (event.currentTarget.readyState >= 3) setLoading(false); }}
   onCanPlay={event => { if (!event.currentTarget.paused) setLoading(false); }}
   onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
   onLoadedMetadata={event => { const value = event.currentTarget.duration; setDuration(Number.isFinite(value) ? value : 0); }}
   onError={() => { if (ref.current?.getAttribute('src')) fail(); }}
   onEnded={() => {
    setLoading(false);
    if (repeat) { if (ref.current) ref.current.currentTime = 0; setTime(0); start(); }
    else { wantsPlayback.current = false; ++request.current; ref.current?.pause(); setPlaying(false); }
   }} />
 </Context.Provider>;
}
function clock(value: number) { return Number.isFinite(value) ? `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}` : '0:00'; }
export function volumeLevel(volume: number): 0 | 1 | 2 | 3 {
 if (volume <= 0) return 0;
 if (volume <= .5) return 1;
 return volume < 1 ? 2 : 3;
}
function VolumeIcon({ volume }: { volume: number }) {
 const level = volumeLevel(volume);
 if (!level) return <VolumeX />;
 return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
  <path d="M9 5 4 9H1v6h3l5 4Z" />
  <path d="M13 10v4" />
  {level >= 2 && <path d="M17 7v10" />}
  {level >= 3 && <path d="M21 4v16" />}
 </svg>;
}
const EXPAND_EVENT = 'ugatunes:expand-player';
/** Asks the global player to show its full-screen view. */
export function openFullPlayer() { window.dispatchEvent(new Event(EXPAND_EVENT)); }
export function GlobalMusicPlayer() {
 const p = useMusicPlayer();
 const [expanded, setExpanded] = useState(true);
 const [queueOpen, setQueueOpen] = useState(false);
 const [volumeOpen, setVolumeOpen] = useState(false);
 const [settingsOpen, setSettingsOpen] = useState(false);
 const expandRef = useRef<HTMLButtonElement>(null);
 const track = p.currentTrack;
 useEffect(() => {
  if (!track) { setExpanded(true); setQueueOpen(false); setVolumeOpen(false); setSettingsOpen(false); }
 }, [track]);
 useEffect(() => {
  const open = () => setExpanded(true);
  window.addEventListener(EXPAND_EVENT, open);
  return () => window.removeEventListener(EXPAND_EVENT, open);
 }, []);
 if (!track) return null;
 const minimise = () => { setExpanded(false); setQueueOpen(false); setVolumeOpen(false); setSettingsOpen(false); };
 const pauseLabel = p.isPlaying || p.isLoading ? 'Pause' : 'Play';
 const playIcon = p.isLoading ? <LoaderCircle className="motion-safe:animate-spin" /> : p.isPlaying ? <Pause fill="currentColor" /> : <Play fill="currentColor" />;
 const status = <>{p.isLoading && <p role="status" className="text-xs text-highlight">{p.time > 0 ? 'Buffering…' : 'Loading…'}</p>}{p.error && <p role="alert" className="text-xs text-destructive">{p.error}</p>}</>;
 const artwork = track.cover ? <img key={track.cover} src={track.cover} alt={`${track.title} cover`} className="now-playing-art" onError={event => { event.currentTarget.hidden = true; }} /> : null;
 return <>
  {!expanded && <Button ref={expandRef} className="player-floating" aria-label="Expand music player" title={`Open player: ${track.title}`} onClick={() => setExpanded(true)}>
   {p.isLoading ? <LoaderCircle className="motion-safe:animate-spin" /> : <AudioLines />}<span>Player</span>
  </Button>}
  <Dialog open={expanded} onOpenChange={value => { if (!value) minimise(); else setExpanded(true); }}>
   <DialogPortal>
    <DialogSurface className="now-playing-dialog" onCloseAutoFocus={event => { event.preventDefault(); expandRef.current?.focus(); }}>
     <header className="now-playing-header">
      <Button variant="ghost" size="icon" aria-label="Hide Player" title="Minimise player" onClick={minimise}><ChevronDown /></Button>
      <span className="now-playing-eyebrow">NOW PLAYING</span>
      <Button variant="ghost" size="icon" aria-label="Close player" title="Stop and close player" onClick={p.close}><X /></Button>
     </header>
     <div className="now-playing-body">
      <div className="now-playing-cover">
       {queueOpen ? <section className="now-playing-queue" aria-label="Play queue">
        <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Play queue</h2><Button variant="ghost" size="icon" aria-label="Close queue" title="Close queue" onClick={() => setQueueOpen(false)}><X /></Button></div>
        <div className="now-playing-queue-list">{p.queue.map((song, i) => <Button key={`${song.artistId}-${song.id}-${i}`} variant="ghost" className={`h-auto w-full justify-start gap-3 whitespace-normal py-3 text-left ${song === track ? 'text-primary' : ''}`} onClick={() => p.playTrack(song, p.queue)}><span className="text-xs text-muted-foreground">{i + 1}</span><span className="min-w-0"><span className="block text-sm">{song.title}</span><span className="block text-xs text-muted-foreground">{song.artist}</span></span>{song === track && <Music2 className="ml-auto shrink-0" />}</Button>)}</div>
       </section> : <><Music2 className="now-playing-placeholder" aria-hidden="true" />{artwork}</>}
      </div>
      <div className="now-playing-details">
       <DialogTitle asChild><h1><Link to="/song/$artistId/$songId" params={{ artistId: track.artistId, songId: track.id }} onClick={minimise}>{track.title}</Link></h1></DialogTitle>
       <DialogDescription asChild><p><Link to="/artist/$artistId" params={{ artistId: track.artistId }} onClick={minimise}>{track.artist}</Link></p></DialogDescription>
       {status}
      </div>
      <div className="now-playing-seek">
       <input aria-label="Seek" type="range" min="0" max={p.duration} value={Math.min(p.time, p.duration) || 0} step=".1" disabled={!p.duration} onChange={event => p.seek(Number(event.target.value))} />
       <div className="flex justify-between text-xs text-muted-foreground"><span>{clock(p.time)}</span><span>{clock(p.duration)}</span></div>
      </div>
      <div className="now-playing-transport">
       <Button variant="ghost" size="icon" className={p.shuffle ? 'text-primary' : 'text-muted-foreground'} title="Shuffle" aria-label="Shuffle" aria-pressed={p.shuffle} onClick={() => p.setShuffle(!p.shuffle)}><Shuffle /></Button>
       <Button variant="ghost" size="icon" className="now-playing-skip" title="Previous song" aria-label="Previous song" onClick={p.previous}><SkipBack fill="currentColor" /></Button>
       <Button className="now-playing-play" size="icon" title={pauseLabel} aria-label={pauseLabel} onClick={p.toggle}>{playIcon}</Button>
       <Button variant="ghost" size="icon" className="now-playing-skip" title="Next song" aria-label="Next song" onClick={p.next}><SkipForward fill="currentColor" /></Button>
       <Button variant="ghost" size="icon" className={p.repeat ? 'text-primary' : 'text-muted-foreground'} title={p.repeat ? 'Repeat song: on' : 'Repeat song: off'} aria-label="Repeat song" aria-pressed={p.repeat} onClick={() => p.setRepeat(!p.repeat)}>{p.repeat ? <Repeat1 /> : <Repeat />}</Button>
      </div>
      <footer className="now-playing-tools">
       <DownloadButton key={`${track.artistId}-${track.id}`} track={track} player />
       <Button variant="ghost" className={`player-control ${queueOpen ? 'text-primary' : ''}`} aria-label="Queue" title="Play queue" aria-expanded={queueOpen} onClick={() => setQueueOpen(!queueOpen)}><ListMusic /><span>Queue</span></Button>
       <Popover open={volumeOpen} onOpenChange={setVolumeOpen}>
        <PopoverTrigger asChild><Button variant="ghost" className="player-control" title={`Adjust volume: ${Math.round(p.volume * 100)}%`} aria-label="Adjust volume"><VolumeIcon volume={p.volume} /><span>Volume</span></Button></PopoverTrigger>
        <PopoverContent side="top" align="center" sideOffset={12} className="z-[80] w-56" aria-label="Volume controls">
         <div className="mb-3 flex items-center justify-between text-sm"><label htmlFor="player-volume">Volume</label><output htmlFor="player-volume" className="text-muted-foreground">{Math.round(p.volume * 100)}%</output></div>
         <input id="player-volume" aria-label="Volume" aria-valuetext={`${Math.round(p.volume * 100)} percent`} type="range" min="0" max="100" step="1" value={Math.round(p.volume * 100)} onChange={event => p.setVolume(Number(event.target.value) / 100)} className="h-6 w-full" />
        </PopoverContent>
       </Popover>
       <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
        <PopoverTrigger asChild><Button variant="ghost" className="player-control" aria-label="Playback settings" title="Playback settings"><MoreHorizontal /><span>More</span></Button></PopoverTrigger>
        <PopoverContent side="top" align="end" sideOffset={12} className="z-[80] w-56">
         <label htmlFor="player-speed" className="mb-3 block text-sm">Playback speed</label>
         <Select value={String(p.playbackRate)} onValueChange={value => p.setPlaybackRate(Number(value))}>
          <SelectTrigger id="player-speed" aria-label="Playback speed"><SelectValue /></SelectTrigger>
          <SelectContent side="top" className="z-[90]">{[.5, .75, 1, 1.25, 1.5, 2].map(rate => <SelectItem key={rate} value={String(rate)}>{rate === 1 ? '1× (Normal)' : `${rate}×`}</SelectItem>)}</SelectContent>
         </Select>
        </PopoverContent>
       </Popover>
      </footer>
     </div>
    </DialogSurface>
   </DialogPortal>
  </Dialog>
 </>;
}
