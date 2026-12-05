import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { songDownloadUrl } from '@/lib/music/download';
import type { MusicTrack } from '@/lib/music/types';

export function DownloadButton({ track, player = false }: { track: MusicTrack; player?: boolean }) {
  const url = songDownloadUrl(track);
  const label = `Download ${track.title}`;
  const content = <><Download /><span>{player ? 'Download' : 'Download song'}</span></>;
  if (!url) return <Button variant={player ? 'ghost' : 'outline'} className={player ? 'player-control' : ''} disabled aria-label={label} title="Download unavailable">{content}</Button>;
  return <Button asChild variant={player ? 'ghost' : 'outline'} className={player ? 'player-control' : ''}>
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>{content}</a>
  </Button>;
}
