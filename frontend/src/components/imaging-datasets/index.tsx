import { useEffect, useState } from 'react';
import { HubShell } from '@/components/shared/HubShell';
import { layers, type ImagingRow } from '@/data/imagingDatasets';

function Results({ rows }: { rows: ImagingRow[] }) {
  const [limit, setLimit] = useState(40);
  return <div>
    <p className="text-muted-foreground my-3">{rows.length.toLocaleString()} source rows · May include versions and unverified leads</p>
    <ul className="divide-y">
      {rows.slice(0, limit).map(r => <li key={r.source + r.row} className="py-3 break-words">
        <div className="flex flex-wrap justify-between gap-2">
          {/^https?:\/\//i.test(r.url)
            ? <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 font-medium">{r.title} ↗</a>
            : <span className="font-medium">{r.title}</span>}
          <span className="text-muted-foreground">{r.status}</span>
        </div>
        {r.note && <p className="mt-1">{r.note}</p>}
        <small className="text-muted-foreground">{r.doi} · {r.source} #{r.row}</small>
      </li>)}
    </ul>
    {rows.length > limit && <button className="border p-2" onClick={() => setLimit(limit + 40)}>Show 40 more</button>}
  </div>;
}

export function ImagingDatasetsHub() {
  const [rows, setRows] = useState<ImagingRow[]>([]);
  const [query, setQuery] = useState('');
  const [mri, setMri] = useState(true);
  const [status, setStatus] = useState('Reading local registry…');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setStatus('Reading local registry…');
    fetch('/__imaging', { signal: controller.signal, headers: { 'X-Atlas-Local': '1' } })
      .then(res => { if (!res.ok) throw Error(); return res.json(); })
      .then(data => { if (!controller.signal.aborted) { setRows(data.rows); setStatus('Local snapshot · ' + new Date().toLocaleTimeString()); } })
      .catch(() => { if (!controller.signal.aborted) { setRows([]); setStatus('Registry unavailable. Check the source folder and Python.'); } });
    return () => controller.abort();
  }, [revision]);
  const filtered = rows.filter(r => (!mri || r.mri) &&
    [r.title, r.doi, r.note, r.url, r.status].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <HubShell domainId="imaging-datasets" views={layers.map(([id, label]) => {
    const matches = filtered.filter(r => r.source === id);
    return { id, label: label + ' · ' + matches.length, shortLabel: label, render: () => <Results rows={matches} /> };
  })}>
    <div className="flex flex-wrap items-center gap-3">
      <input type="search" className="border bg-background p-2 min-w-0 flex-1" aria-label="Search records" placeholder="Dataset, DOI or evidence" value={query} onChange={e => setQuery(e.target.value)} />
      <label><input type="checkbox" checked={mri} onChange={e => setMri(e.target.checked)} /> MRI candidates only</label>
      <button className="underline" onClick={() => setRevision(v => v+1)}>Refresh</button>
      <small role="status">{status}</small>
    </div>
  </HubShell>;
}
