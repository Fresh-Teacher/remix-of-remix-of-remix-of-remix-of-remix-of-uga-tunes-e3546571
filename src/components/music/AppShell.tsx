import { Link, useNavigate, useLocation } from '@tanstack/react-router';
import { Compass, Users, Search, Home, Menu } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetClose } from '@/components/ui/sheet';
import { ThemeToggle, BackToTop } from './ShellControls';
import { SearchForm } from './CatalogUI';
import { useMusicPlayer } from './MusicPlayerProvider';
function BrandMark(){const {isPlaying}=useMusicPlayer();return <span className={`brand-mark ${isPlaying?'is-playing':''}`} aria-hidden="true"><span/><span/><span/><span/></span>;}
export function AppShell({children}:{children:ReactNode}) {
 const navigate=useNavigate();const path=useLocation({select:l=>l.pathname});
 const [menuOpen, setMenuOpen] = useState(false);
 const search=(q:string)=>{void navigate({to:'/search',search:{q,page:1}});};
 return <><header className="site-header"><div className="header-inner">
 <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
  <SheetTrigger asChild><Button variant="ghost" size="icon" className="shrink-0 md:hidden" aria-label="Open navigation menu" title="Open navigation menu"><Menu /></Button></SheetTrigger>
  <SheetContent side="left" className="side-navigation" aria-describedby={undefined}>
   <SheetTitle className="flex items-center gap-3"><BrandMark/>UgaTunes</SheetTitle>
   <nav aria-label="Side navigation" className="side-links">
    <SheetClose asChild><Button asChild variant="ghost" className={path==='/'?'side-link active':'side-link'}><Link to="/" aria-current={path==='/'?'page':undefined}><Home />Home</Link></Button></SheetClose>
    <SheetClose asChild><Button asChild variant="ghost" className={path.startsWith('/artist')?'side-link active':'side-link'}><Link to="/artists" search={{letter:'All',q:'',page:1}} aria-current={path.startsWith('/artist')?'page':undefined}><Users />Artists</Link></Button></SheetClose>
    <SheetClose asChild><Button asChild variant="ghost" className="side-link"><Link to="/" hash="explore"><Compass />Discover</Link></Button></SheetClose>
   </nav>
  </SheetContent>
 </Sheet>
 <Link to="/" aria-label="UgaTunes home" className="brand"><BrandMark/><span className="brand-name">UgaTunes</span></Link><nav aria-label="Main navigation" className="desktop-links"><Link to="/" className={path==='/'?'active':''} aria-current={path==='/'?'page':undefined}>Discover</Link><Link to="/artists" search={{letter:'All',q:'',page:1}} className={path.startsWith('/artist')?'active':''} aria-current={path.startsWith('/artist')?'page':undefined}>Artists</Link></nav><div className="header-search">{path!=='/search' && path!=='/artists' && <SearchForm key={path} value="" onSearch={search}/>}</div><ThemeToggle /></div></header><main className="app-main">{children}<footer className="site-footer"><span>© {new Date().getUTCFullYear()} UgaTunes. Ugandan music.</span><nav className="footer-links" aria-label="Site information"><Link to="/about">About</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/copyright">Copyright</Link><Link to="/artists" search={{letter:'All',q:'',page:1}}>Browse artists</Link></nav></footer></main><nav className="mobile-nav" aria-label="Phone navigation"><Link to="/" aria-current={path==='/'?'page':undefined} className={path==='/'?'text-primary':'text-muted-foreground'}><Home className="size-5"/>Home</Link><Link to="/search" search={{q:'',page:1}} aria-current={path==='/search'?'page':undefined} className={path==='/search'?'text-primary':'text-muted-foreground'}><Search className="size-5"/>Search</Link><Link to="/artists" search={{letter:'All',q:'',page:1}} aria-current={path.startsWith('/artist')?'page':undefined} className={path.startsWith('/artist')?'text-primary':'text-muted-foreground'}><Users className="size-5"/>Artists</Link><Link to="/" hash="explore" className="text-muted-foreground"><Compass className="size-5"/>Discover</Link></nav><BackToTop /></>;
}
