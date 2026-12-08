'use client';
import dynamic from 'next/dynamic';
import ThemeToggle from '@/components/ThemeToggle';
import {useSession} from '@/components/shell/session';
import {startSignIn} from '@/lib/sign-in';
import {DEMO_TITLE,DEMO_TUNE} from '@/lib/demo';

const ScoreWorkspace=dynamic(()=>import('@/components/ScoreWorkspace'),{ssr:false,loading:()=><p className="loading-score">Opening the score…</p>});

/** The score player on the demo song: playback, chord backing, editing and downloads, with no account and no engine. */
export default function DemoScore(){
 const {user}=useSession();
 return <div className="app-shell">
  <ThemeToggle/>
  <main>
   <ScoreWorkspace result={{abc:DEMO_TUNE,status:'Demo',downloads:[]}} source={{title:DEMO_TITLE,artist:'Demo song'}} label="demo score"
    onNew={()=>{location.href=user?'/score':'/demo';}}/>
   {!user&&<p className="score-save-note needs" role="status">This score was written for the demo. Sign in to turn your own recording into one.{' '}
    <button onClick={()=>startSignIn('/score')}>Sign in</button></p>}
  </main>
 </div>;
}
