import Link from 'next/link';
import {Compass,FileMusic,RotateCcw,SlidersHorizontal,Sparkles} from 'lucide-react';
import {DEMO_TITLE} from '@/lib/demo';

/**
 * The way in for visitors without an account: the two parts of Orfeu that run
 * entirely in the browser, opened on a song written for the demo, and what the
 * AI adds once they sign in.
 */
export default function DemoHub(){
 return <div className="home demo">
  <section className="home-hero">
   <h1>Try Orfeu without an account</h1>
   <p className="demo-lead">The score player and the studio run entirely in your browser. Both open on <em>{DEMO_TITLE}</em>, a short song written for this demo.</p>
  </section>
  <ul className="demo-grid">
   <li className="demo-card">
    <span className="demo-icon"><FileMusic size={20}/></span>
    <h2>Sheet music</h2>
    <p>Play the song from its score. The notes light up as it plays, a chord backing can join in, and the score downloads as ABC or MIDI.</p>
    <div className="demo-actions"><a className="demo-open" href="/demo/score">Open the score</a></div>
   </li>
   <li className="demo-card">
    <span className="demo-icon"><SlidersHorizontal size={20}/></span>
    <h2>Studio</h2>
    <p>The same song as a two-track project. Play, cut, move and mix the clips, record your own take over them, and export a WAV.</p>
    <div className="demo-actions"><a className="demo-open" href="/demo/studio">Open the studio</a>
     <a className="demo-restart" href="/demo/studio?fresh=1" title="Discard your changes to the demo project"><RotateCcw size={13}/> Start over</a></div>
   </li>
  </ul>
  <section className="demo-ai">
   <span className="demo-icon"><Sparkles size={20}/></span>
   <div>
    <h2>With an account</h2>
    <p>Writing a song from a sentence, turning your own recording into sheet music, restyling or extending a stretch of audio, and splitting a mix into stems all run on GPUs, so they ask you to sign in. Transcription and stems use your own free Hugging Face allowance.</p>
    <Link href="/"><Compass size={14}/> Listen to songs people made and shared</Link>
   </div>
  </section>
 </div>;
}
