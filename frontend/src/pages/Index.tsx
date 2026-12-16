import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Layout } from '@/components/layout';
import { HeroDiagram } from '@/components/home/HeroDiagram';
import { actions, imaging } from '@/components/home/destinations';
import { illustrations } from '@/components/home/illustrations';
import { animateCards } from '@/components/home/motion';
import { buildSearchIndex } from '@/lib/searchIndex';
import { Destination } from '@/components/home/Destination';
import './atlas-home.css';

function AtlasSearch(){
 const [term,setTerm]=useState('');
 const [query,setQuery]=useState('');
 const items=useMemo(()=>[
  ...actions.map(x=>({label:x.title,url:x.url,detail:x.detail})),
  ...imaging.map(x=>({...x,detail:x.detail+' MRI datasets test retest'})),
  ...actions.slice(1).flatMap(x=>x.links.map(l=>({...l,detail:x.title}))),
  ...buildSearchIndex().filter(x=>x.type!=='launch' && x.type!=='player').map(x=>({label:x.title,url:x.url,detail:[x.subtitle,...x.keywords].join(' ')}))
 ],[]);
 const normalize=(s:string)=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const words=normalize(query).split(' ');
 const matches=items.filter(x=>words.every(w=>normalize(x.label+' '+x.detail).includes(w)))
   .sort((a,b)=>Number(normalize(b.label).includes(normalize(query)))-Number(normalize(a.label).includes(normalize(query))));
 return <>
 <form role="search" onSubmit={e=>{e.preventDefault();setQuery(normalize(term))}}>
  <Search size={19} aria-hidden="true"/>
  <input aria-label="Search Atlas" type="search" required value={term} onChange={e=>{setTerm(e.target.value);setQuery('')}} placeholder="Search datasets, topics or guides…"/>
  <button>Search →</button>
 </form>
 <div className="atlas-try">Try <Link to="/research/imaging-datasets">Test–retest MRI</Link><Link to="/directory?domain=oncology">Oncology</Link><Link to="/open-calls">Funding</Link></div>
 {query && <section className="atlas-results" aria-live="polite">
  <button className="float-right underline" onClick={()=>{setTerm('');setQuery('')}}>Clear</button>
  <p>{matches.length?('Top matches · '+Math.min(matches.length,8)+' of '+matches.length):'No matches. Try MRI, oncology or funding.'}</p>
  {matches.slice(0,8).map((x,i)=><div key={i}><Destination {...x}/></div>)}
 </section>}
 </>
}

export default function Index(){
 const grid=useRef<HTMLDivElement>(null);
 useEffect(()=>animateCards(grid.current),[]);
 return <Layout><div className="container atlas-home">
  <section className="atlas-intro">
   <div><span className="atlas-kicker">Independent research atlas</span>
    <h1 className="heading-display">Explore the world<br/>of healthcare AI<span>.</span></h1>
    <p>Find research data, funding and jobs. Explore the organisations behind healthcare AI.</p>
    <AtlasSearch/>
   </div>
   <div className="atlas-orbits"><HeroDiagram/></div>
  </section>
  <div className="atlas-bar"><h2 className="heading-section">What would you like to do?</h2><Link to="/research">Research →</Link></div>
  <div ref={grid} className="atlas-cards">
   {actions.map(x=><article key={x.art} data-art={x.art}>
    <Link to={x.url} className="block">
     <figure aria-hidden="true" dangerouslySetInnerHTML={{__html:illustrations[x.art]}}/>
     <h3 className="heading-md">{x.title}<span>→</span></h3>
    </Link>
    <p>{x.detail}</p>
    <div className="atlas-options">{x.links.map(l=><Destination key={l.url} {...l}/>)}</div>
   </article>)}
  </div>
  <div className="atlas-bar"><h2 className="heading-section">Imaging Datasets</h2><Link to="/research/imaging-datasets">View collection →</Link></div>
  {imaging.map(x=><article className="atlas-row" key={x.url}><h3 className="heading-md"><Destination {...x}/></h3><p>{x.detail}</p></article>)}
  <div id="events" className="atlas-options py-10"><Link to="/news">Latest news →</Link><Link to="/data">Open data →</Link><Link to="/contact">Suggest a correction →</Link></div>
 </div></Layout>
}