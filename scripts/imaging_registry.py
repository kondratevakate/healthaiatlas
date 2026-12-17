"""Read a local imaging-discovery workspace without changing it."""
import argparse, csv, json, re, sqlite3, sys
from pathlib import Path
from collections import Counter

MRI = re.compile(r'(?<![a-z])(?:[dfqs]?mri|mr|mra|mrs[i]?|dti|dwi|bold|flair|t[12]w|mp[_ -]?rage|\u043c\u0440\u0442|irm|rmn|cmr|asl)(?![a-z])|magnetic.resonance|\u043c\u0430\u0433\u043d\u0438\u0442\u043d\u043e.\u0440\u0435\u0437\u043e\u043d\u0430\u043d\u0441|磁共振|磁気共鳴|resonancia magn|ressonância magn|résonance magn|kernspin|fastmri|openneuro|brainweb|ismrm|adni|fbirn', re.I)
CORE = ['discovery/selected.csv','discovery/families.csv','discovery/mri01/combined.csv']
def sources(root, full):
    names = list(CORE)
    if full:
        paths = [*root.glob('*'), *(root/'exports').glob('*'), *(root/'discovery').rglob('*')]
        names += sorted({p.relative_to(root).as_posix() for p in paths if p.suffix in ('.csv','.psv')} - set(names))
        names += ['exports/events.json','studies.json','land.json']
    for name in names:
        with (root/name).open(encoding='utf-8-sig',newline='') as f:
            if name.endswith('.json'):
                records=json.load(f)
                if isinstance(records,dict):
                    records=[{k:v} for k,v in records.items()]
            else:
                records=csv.DictReader(f,delimiter='|' if name.endswith('.psv') else ',')
            for i,r in enumerate(records,1):
                yield name,i,r if isinstance(r,dict) else {'value':r}
    db=root/'_runs/collector/registry.sqlite'
    con=sqlite3.connect(db.as_uri()+'?mode=ro',uri=True)
    try:
        con.row_factory=sqlite3.Row
        for i,r in enumerate(con.execute("""select r.*,v.status,v.family,v.evidence,
          group_concat(distinct p.topic) topics from records r left join verdict v using(key,revision)
          left join events e using(key,revision) left join calls c on c.id=e.call left join plan p on p.id=c.job
          group by r.key,r.revision order by r.key,r.revision"""),1):
            yield 'collector',i,dict(r)
    finally:
        con.close()

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root',type=Path,default=Path('C:/Projects/02_academia/studies/imaging-discovery'))
    ap.add_argument('--scope',choices=['mri','all'],default='mri')
    ap.add_argument('--contains',action='append',default=[],help='Repeat for OR matching over original fields')
    ap.add_argument('--limit',type=int,default=8)
    ap.add_argument('--jsonl',action='store_true',help='Stream every matching original row to stdout')
    ap.add_argument('--hub',action='store_true',help='Local Atlas shortlist and discovery layers')
    a=ap.parse_args()
    csv.field_size_limit(10000000)
    counts=Counter()
    sample=[]
    scanned=0
    for src,i,r in sources(a.root.resolve(),not a.hub):
        scanned+=1
        raw=json.dumps(r,ensure_ascii=False)
        mri=src.startswith('discovery/mri01/') or bool(MRI.search(raw))
        if not mri and a.scope=='mri':continue
        if a.contains and not any(t.casefold() in raw.casefold() for t in a.contains):continue
        counts[src]+=1
        if a.jsonl:
            print(json.dumps(dict(source=src,row=i,fields=r),ensure_ascii=False))
            continue
        if not a.hub and len(sample)>=a.limit:continue
        title=next((r[k] for k in ('title','resource','name','dataset','repository','key','doi') if r.get(k)),src)
        url=r.get('url') or r.get('link') or ''
        sample.append(dict(source=src,row=i,title=str(title),url=url,doi=r.get('doi') or '',
            status=r.get('status') or r.get('screen') or ('selected' if src==CORE[0] else 'candidate'),
            note=' '.join(str(r.get(k) or '') for k in ('evidence','limit','license')).strip(),mri=mri))
    if not a.jsonl:
        print(json.dumps(dict(scanned=scanned,matches=sum(counts.values()),layers=dict(counts.most_common(6)),rows=sample),ensure_ascii=False))
if __name__=='__main__':
    main()
