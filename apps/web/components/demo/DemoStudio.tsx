'use client';
import dynamic from 'next/dynamic';
import {useEffect,useState} from 'react';
import {useSession} from '@/components/shell/session';
import {get} from '@/lib/local';
import type {Draft} from '@/lib/studio/drafts';
import {DEMO_DRAFT,prepareDemoStudio} from '@/lib/demo';

const Studio=dynamic(()=>import('@/components/studio/Studio'),{ssr:false,
 loading:()=><div className="auth-loading"><span className="spinner"/></div>});

/** Whether this browser still holds the demo project, audio and all, from an earlier visit. */
async function heldDemo(){
 const draft=await get<Draft>('drafts',DEMO_DRAFT).catch(()=>undefined);if(!draft)return false;
 const keys=[...new Set(draft.project.clips.map(clip=>clip.buffer))];
 return (await Promise.all(keys.map(key=>get<Blob>('audio',key).catch(()=>undefined)))).every(Boolean);
}

/**
 * The studio on the demo project. A visitor keeps their changes in this browser
 * and gets them back on the next visit; `?fresh=1` builds the project again.
 * Signed in, the same project can be saved to the library like any other.
 */
export default function DemoStudio(){
 const {user,signOut}=useSession();
 const [draft,setDraft]=useState<string>(),[error,setError]=useState('');
 useEffect(()=>{
  let active=true;
  const fresh=new URLSearchParams(location.search).has('fresh');
  (async()=>fresh||!await heldDemo()?prepareDemoStudio():DEMO_DRAFT)()
   .then(key=>{if(active)setDraft(key);})
   .catch(()=>{if(active)setError('The demo project could not be prepared in this browser. Reload the page to try again.');});
  return()=>{active=false;};
 },[]);
 if(error)return <div className="auth-loading"><p role="alert">{error}</p></div>;
 if(!draft)return <div className="auth-loading" role="status" aria-label="Preparing the demo project"><span className="spinner"/></div>;
 return user?<Studio user={user} signOut={()=>void signOut()} open={{draft}}/>
  :<Studio user={{name:'Visitor'}} signOut={()=>{}} open={{draft}} guest/>;
}
