import {COLORS,type Project} from '@/lib/studio/model';
import {saveDraft} from '@/lib/studio/drafts';
import {renderScore,SampleCache} from '@/lib/score-playback';

/**
 * What visitors without an account can try: a lead sheet written for the demo,
 * and a studio project built from it. Everything here runs in the browser,
 * so the demo needs no GPU, no engine and no sign-in.
 */
export const DEMO_TITLE='Lantern Street';
export const DEMO_BPM=100;
export const DEMO_TUNE=`X:1
T:${DEMO_TITLE}
C:Orfeu demo
M:4/4
L:1/8
Q:1/4=${DEMO_BPM}
K:G
"G" B2 d2 d2 B2 | "D" A2 F G A4 | "Em" G2 B2 e2 d2 | "C" c2 B2 A4 |
"G" B2 d2 g2 f2 | "D" e d c B A2 F2 | "C" G2 A2 B2 c2 | "D" d6 z2 |
"C" e2 e2 g2 e2 | "G" d2 B2 G4 | "Am" A2 c2 e2 d2 | "D" c B A G A4 |
"C" e2 g2 g2 f2 | "G/B" e2 d2 B2 G2 | "Am" A2 B2 "D" c2 A2 | "G" G6 z2 |]`;

/** The chord names in the tune, bar by bar; the one bar with two chords changes halfway. */
const BARS=['G','D','Em','C','G','D','C','D','C','G','Am','D','C','G/B',['Am','D'],'G'];
const BAR=4*60/DEMO_BPM;
const CHORDS=BARS.flatMap((bar,i)=>typeof bar==='string'?[{time:i*BAR,name:bar}]:bar.map((name,j)=>({time:(i+j/2)*BAR,name})));

/** The draft the demo studio opens: this browser's copy, so a visitor's edits survive a refresh. */
export const DEMO_DRAFT='orfeu-demo';

/** Render the tune with the piano samples Orfeu ships, and keep it as a studio draft in this browser. */
export async function prepareDemoStudio(){
 const ABC=await import('abcjs');
 // '*' parses the tune without drawing it anywhere.
 const [tune]=ABC.renderAbc('*',DEMO_TUNE);
 const {melody,band}=await renderScore(tune,0,new SampleCache());
 const melodyKey=`${DEMO_DRAFT}-melody`,bandKey=`${DEMO_DRAFT}-band`;
 const project:Project={bpm:DEMO_BPM,key:'G',chords:CHORDS,
  tracks:[{id:'melody',name:'Melody',color:COLORS[1],volume:.9,pan:0,mute:false,solo:false},
   {id:'band',name:'Chords & bass',color:COLORS[3],volume:.55,pan:0,mute:false,solo:false}],
  clips:[{id:'melody-clip',trackId:'melody',buffer:melodyKey,start:0,offset:0,duration:melody.duration,name:`${DEMO_TITLE} · melody`,score:{abc:DEMO_TUNE,lyrics:''}},
   {id:'band-clip',trackId:'band',buffer:bandKey,start:0,offset:0,duration:band.duration,name:`${DEMO_TITLE} · chords & bass`}]};
 const createdAt=new Date().toISOString();
 await saveDraft({key:DEMO_DRAFT,name:DEMO_TITLE,projectId:null,project,saved:true,createdAt,uploaded:[],updatedAt:Date.now(),jobs:[]},
  new Map([[melodyKey,melody],[bandKey,band]]));
 return DEMO_DRAFT;
}
