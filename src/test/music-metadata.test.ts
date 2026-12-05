import { describe, expect, it } from 'vitest';
import { musicHead } from '@/lib/music/catalog';

describe('Music page metadata', () => {
  it('uses a self-referencing canonical and social URL for a song', () => {
    const path = '/song/ksheebah-684e5ef72e7eca30/126840-0';
    const head = musicHead('Stress Killer · Sheebah Karungi', 'Listen on UgaTunes.', undefined, path, 'music.song');

    expect(head.links).toEqual([{ rel: 'canonical', href: path }]);
    expect(head.meta).toContainEqual({ property: 'og:url', content: path });
    expect(head.meta).toContainEqual({ property: 'og:type', content: 'music.song' });
  });

  it('does not emit artwork tags for a relative image URL', () => {
    const head = musicHead('Artist', 'Listen on UgaTunes.', '/cover.jpg', '/artist/example');

    expect(head.meta.some(tag => 'property' in tag && tag.property === 'og:image')).toBe(false);
    expect(head.meta.some(tag => 'name' in tag && tag.name === 'twitter:image')).toBe(false);
  });
});
