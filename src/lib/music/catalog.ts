import { createIsomorphicFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { queryOptions } from '@tanstack/react-query';
import { notFound } from '@tanstack/react-router';
import { adaptArtist, normalize, type RawArtist, type ArtistSummary, type BrowseData, type SongResult } from './types';

const assetUrl = createIsomorphicFn().server((path: string) => new URL(path, getRequest().url).href).client((path: string) => path);
export async function readCatalog<T>(path: string): Promise<T> {
 const response = await fetch(assetUrl(`/data/music-catalog/${path}`));
 if (response.status===404) throw notFound();
 if (!response.ok) throw new Error('The music collection could not be loaded.');
 return response.json() as Promise<T>;
}
const cache = { staleTime: 300_000, gcTime: 60_000 };
export const browseOptions = () => queryOptions({queryKey:['browse'],queryFn:()=>readCatalog<BrowseData>('browse.json'),...cache});
export const artistOptions = (id:string) => queryOptions({queryKey:['artist',id],queryFn:async()=>{
 if(!/^[a-z0-9-]+$/.test(id)) throw notFound();
 return adaptArtist(id,await readCatalog<RawArtist>(`artists/${id}.json`));
},...cache});
export const directoryOptions = (letter:string,page:number) => queryOptions({queryKey:['directory',letter,page],queryFn:async()=>{
 if(!['All','#',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].includes(letter) || !Number.isInteger(page) || page<1) throw notFound();
 const browse=await readCatalog<BrowseData>('browse.json');
 const total=letter==='All'?browse.totalArtists:(browse.alphabet[letter] ?? 0);
 const pageSize=letter==='All'?100:48;
 if(page>Math.ceil(total/pageSize)) throw notFound();
 const data=await readCatalog<{items:ArtistSummary[]}>(letter==='All'?`directory/${page}.json`:`alphabet/${letter==='#'?'other':letter}-${page}.json`);
 return {items:data.items,total,pageSize};
},...cache});
interface SearchShard { key:string; pages:number; count:number }
export const searchOptions = (q:string,page:number) => queryOptions({ queryKey:['search',q,page], queryFn:async()=>{
 const text=normalize(q); if(text.length<2) return {artists:[] as ArtistSummary[],songs:[] as SongResult[],more:false};
 const manifest=await readCatalog<Record<string,SearchShard>>('search-manifest.json');
 const token=text.split(' ')[0] ?? '';
 const a=manifest[`a-${token.slice(0,2)}`], s=token.length>=3?manifest[`s-${token.slice(0,3)}`]:undefined;
 const load = async <T extends {name?:string;title?:string}>(shard:SearchShard|undefined):Promise<{items:T[];more:boolean}> => {
  const items:T[]=[];
  if(!shard) return {items,more:false};
  let matches=0;
  const offset=(page-1)*200;
  for(let shardPage=1;shardPage<=shard.pages;shardPage++) {
   const rows=await readCatalog<T[]>(`search/${shard.key}-${shardPage}.json`);
   for(const row of rows) {
    if(!normalize(row.name ?? row.title ?? '').includes(text)) continue;
    if(matches++<offset) continue;
    if(items.length===200) return {items,more:true};
    items.push(row);
   }
  }
  return {items,more:false};
 };
 const [artists,songs]=await Promise.all([load<ArtistSummary>(a),load<SongResult>(s)]);
 return {artists:artists.items,songs:songs.items,more:artists.more || songs.more};
 },...cache });
export function musicHead(title:string,description:string,image?:string,path?:string,type='website') {
 return {
  meta:[
   {title:`${title} — UgaTunes`},
   {name:'description',content:description},
   {property:'og:title',content:`${title} — UgaTunes`},
   {property:'og:description',content:description},
   {property:'og:type',content:type},
   {name:'twitter:card',content:'summary_large_image'},
   ...(path?[{property:'og:url',content:path}]:[]),
   ...(image?.startsWith('https://')?[{property:'og:image',content:image},{name:'twitter:image',content:image}]:[]),
  ],
  links:path?[{rel:'canonical',href:path}]:[],
 };
}
