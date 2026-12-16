export const imaging = [
  {label:'Repeat a brain scan at 3T', detail:'How much does a measurement change between scans or across scanners?', url:'https://doi.org/10.5281/zenodo.8234101'},
  {label:'Follow the same people across 7T scanners',detail:'Explore the Traveling Heads study to investigate differences between sites.',url:'https://doi.org/10.5281/zenodo.4590281'},
  {label:'Test a lung MRI phantom',detail:'Inspect the raw data and analysis scripts for a multicentre reference phantom.',url:'https://doi.org/10.11588/DATA/FHOCRZ'},
];
export const actions = [
  {art:'scan',title:'Find research data',url:'/research/imaging-datasets',detail:'Can you reproduce an MRI measurement on a different scanner?',links:[imaging[0],imaging[1]]},
  {art:'network',title:'Explore the ecosystem',url:'/directory',detail:'Follow a cancer AI product from screening to treatment, or trace a hospital workflow.',links:[{label:'Oncology AI',url:'/directory?domain=oncology'},{label:'Process mining',url:'/directory?domain=process-mining'}]},
  {art:'waves',title:'Find funding',url:'/open-calls',detail:'Compare a startup programme in Abu Dhabi with research funding in the US.',links:[{label:'Hub71+ Life Sciences',url:'https://www.hub71.com/program/hub71-plus-life-sciences'},{label:'ARPA-H calls',url:'https://arpa-h.gov/explore-funding/open-funding-opportunities'}]},
  {art:'steps',title:'Find a job',url:'/jobs',detail:'Explore teams building radiology tools and clinical assistants. Check current roles at the source.',links:[{label:'Rad AI',url:'https://jobs.ashbyhq.com/radai'},{label:'Heidi',url:'https://jobs.ashbyhq.com/heidihealth.com.au'}]},
  {art:'dial',title:'Attend an event',url:'/events',detail:'Plan a medical imaging conference in Auckland or explore the UAE events calendar.',links:[{label:'MICCAI 2027',url:'https://miccai.org/upcoming-conferences/'},{label:'UAE events',url:'/events'}]},
  {art:'surface',title:'Explore a market',url:'/founders',detail:'Compare routes into the UK and UAE, then investigate why health startups failed.',links:[{label:'Markets & regulation',url:'/founders/markets'},{label:'Failure cases',url:'/founders/dead-valley'}]},
];
