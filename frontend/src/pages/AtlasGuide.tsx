import { Link, useLocation } from 'react-router-dom';
import { Layout } from '@/components/layout';
import { PageHeader } from '@/components/shared/PageHeader';
import { actions, imaging } from '@/components/home/destinations';

import { Destination } from '@/components/home/Destination';

export default function AtlasGuide(){
 const {pathname}=useLocation();
 const isData=pathname==='/research/imaging-datasets';
 const isResearch=pathname==='/research';
 const isInsights=pathname==='/insights';
 const title=isData?'Imaging Datasets':isResearch?'Research':isInsights?'Insights':'Opportunities';
 const entries=isData?imaging:isResearch?[
  {label:'Imaging Datasets',url:'/research/imaging-datasets',detail:'Compare repeat scans, traveling subjects and reference phantoms.'},
  {label:'Cancer AI landscape',url:'/directory?domain=oncology',detail:'Explore screening, diagnosis and treatment selection.'},
  {label:'AI in life sciences',url:'/directory?domain=ai-life-sciences',detail:'Explore discovery, diagnostics and research infrastructure.'},
 ]:isInsights?[
  {label:'News',url:'/news',detail:'Read dated reports on products, funding and policy.'},
  {label:'Failure cases',url:'/founders/dead-valley',detail:'Trace the decisions behind company failures.'},
  {label:'Open data',url:'/data',detail:'Inspect the data behind the Atlas.'}
 ]:actions.slice(2,5).map(item=>({...item,label:item.title}));
 return <Layout><div className="container py-12 md:py-16">
  <Link className="inline-block underline underline-offset-4 mb-6" to={isData?'/research':'/'}>← {isData?'Research':'Home'}</Link>
  <PageHeader title={title} subtitle={isData?'Three starting points for MRI reproducibility research. Open each repository to check the protocol, access terms and licence.':isResearch?'Explore research questions, imaging data and clinical networks.':isInsights?'Investigate market signals and the sources behind them.':'Check current availability and deadlines with each organisation.'}/>
  <ul className="divide-y border-y">{entries.map(item=><li key={item.url} className="py-6">
   <h2 className="heading-md hover:underline"><Destination {...item}/></h2>
   <p className="mt-2 text-muted-foreground">{item.detail}</p>
  </li>)}</ul>
 </div></Layout>
}
