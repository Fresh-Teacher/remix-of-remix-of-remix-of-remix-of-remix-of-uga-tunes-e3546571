import type { MusicTrack } from './types';

/** Catalog IDs retain the source song ID before their local index suffix. */
export function songDownloadUrl(track: Pick<MusicTrack, 'id' | 'audioUrl'>): string | undefined {
  const songId = /^(\d+)-\d+$/.exec(track.id)?.[1];
  if (!songId || !track.audioUrl) return undefined;
  try {
    const audio = new URL(track.audioUrl);
    if (audio.protocol !== 'https:' || audio.hostname !== 'www.howwe.ug' || !audio.pathname.startsWith('/_fxs_/_upls_/_sngs_/')) return undefined;
    return `https://www.howwe.ug/download/song/${songId}`;
  } catch { return undefined; }
}
