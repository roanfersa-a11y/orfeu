'use client';
import {FileMusic,Library,Link2,LogIn,LogOut} from 'lucide-react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import Logo from '@/components/Logo';
import Avatar from './Avatar';
import {PlayerProvider} from './Player';
import {startSignIn} from '@/lib/sign-in';
import {useSession} from './session';
import {SongsProvider} from '@/components/songs/useSongs';

export type Section='pecas'|'oficina';
const NAV=[
 {id:'pecas',href:'/',label:'Peças',icon:Library},
 {id:'oficina',href:'/peca/demo',label:'Oficina',icon:FileMusic},
] as const;

function GuestAccount(){
 return <button className="hub-account hub-sign-in" onClick={()=>startSignIn()}><LogIn size={16}/><span>Sign in</span></button>;
}

/** A lista de peças e o atalho da oficina. A oficina em si ocupa a página inteira. */
export default function AppShell({children}:{children:React.ReactNode}){
 const {user,signOut}=useSession(),pathname=usePathname();
 return <SongsProvider user={user}><PlayerProvider key={user?.id??'guest'}><div className="hub">
  <nav className="hub-nav" aria-label="Orfeu">
   <Logo className="hub-logo" size={26}/>
   <ul>{NAV.map(item=>{const Icon=item.icon,content=<><Icon size={17}/><span>{item.label}</span></>;
    return <li key={item.id}><Link href={item.href} aria-current={pathname===item.href?'page':undefined}>{content}</Link></li>;})}</ul>
   {user?<div className="hub-account-area">
    {/* What still runs on the user's own Hugging Face allowance needs one connected to a Orfeu account. */}
    {user.provider==='supabase'&&!user.hf&&<button className="hub-connect" onClick={()=>startSignIn(undefined,'hf')}
     title="Sheet music, stems, lyrics, cover art and sharing still run on a Hugging Face account. Connect yours to use them."><Link2 size={15}/><span>Connect Hugging Face</span></button>}
    <div className="hub-account"><Avatar handle={user.handle} src={user.avatar} lookup={user.provider!=='supabase'}/>
     <span className="hub-handle" title={user.hf?`${user.fullname||user.handle} · Hugging Face: ${user.hf}`:user.fullname||user.handle}>{user.handle}</span>
     <button onClick={()=>void signOut()} aria-label="Sign out" title="Sign out"><LogOut size={15}/></button></div>
   </div>:<GuestAccount/>}
  </nav>
  <main className="hub-main">{children}</main>
 </div></PlayerProvider></SongsProvider>;
}
