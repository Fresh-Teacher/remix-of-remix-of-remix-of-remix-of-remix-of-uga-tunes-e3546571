"""Build small editorial homepage payloads from the supplied static catalog."""
import json
from pathlib import Path

catalog = Path('public/data/music-catalog')
directory = json.loads((catalog / 'directory/1.json').read_text())['items']
by_slug = {artist['sourceSlug']: artist for artist in directory}

def tracks(slugs, start=0, count=2):
    result = []
    for slug in slugs:
        artist = by_slug[slug]
        raw = json.loads((catalog / artist['data']).read_text())
        songs = []
        for index, song in enumerate(raw['tracks']):
            if not song.get('audio_url'):
                continue
            songs.append(dict(id=f"{song.get('song_id', index)}-{index}",
                title=song.get('title') or 'Untitled', artist=raw['artist']['name'],
                artistId=artist['id'], audioUrl=song['audio_url'],
                cover=song['cover'] if song.get('cover') and 'no_cover' not in song['cover'] else raw['artist'].get('image_url', '')))
        result.extend(songs[start:start + count])
    return result

definitions = [
    ('lugaflow', 'Lugaflow essentials', ['FikFameica', 'FeffeBussi', 'GravityOmutujju', 'Navio', 'RechoRey', 'DaAgent'], 1),
    ('gospel', 'Gospel & inspiration', ['JudithBabirye', 'PKWilsonBugembe', 'GabieNtaate'], 0),
    ('dancehall', 'Dancehall selection', ['ZizaBafana', 'BeenieGunter', 'NuttyNeithan', 'KalifahAgaNaga', 'Pallaso', 'Karole'], 1),
    ('voices', 'Beautiful voices', ['RemaNamakula', 'LiamVoice', 'NaavaGrey', 'MauriceKirya', 'IreneNtale', 'Geosteady'], 1),
    ('classics', 'Ugandan classics', ['RadioWeasel', 'JChameleone', 'BobiWine', 'MaddoxSsematimba', 'MesachSemakula', 'MathiasWalukaga'], 15),
    ('next', 'More artists to know', ['JoshuaBaraka', 'AvaPeace', 'Vyroota', 'AcidicVokoz', 'Kapeke', 'NandorLove'], 0),
]
browse = json.loads((catalog / 'browse.json').read_text())
for song in browse['tracks']:
    if not song['cover'] or 'no_cover' in song['cover']:
        artist = next((artist for artist in directory if artist['id'] == song['artistId']), None)
        if artist:
            song['cover'] = artist['imageUrl']
data = dict(totalArtists=browse['totalArtists'], totalTracks=browse['totalTracks'],
    featured=browse['tracks'], quick=tracks(['KSheebah', 'KingSaha', 'SpiceDiana', 'FikFameica', 'JohnBlaq', 'Vinka'], 1, 1),
    countdown=browse['tracks'][:10], artists=directory[:12],
    icons=[by_slug[s] for s in ['RadioWeasel', 'JChameleone', 'BobiWine', 'MaddoxSsematimba', 'DavidLutalo', 'MesachSemakula', 'MathiasWalukaga', 'JudithBabirye']],
    collections=[dict(id=id, title=title, tracks=tracks(slugs, start)) for id, title, slugs, start in definitions],
    discovery=tracks([a['sourceSlug'] for a in directory[80:92]], 0, 2))
(catalog / 'home.json').write_text(json.dumps(data, separators=(',', ':')))
print(f"Prepared homepage: {len(data['collections'])} collections, {len(data['discovery'])} discovery songs")