# Imaging Datasets · local HealthAI Atlas domain

The working registry stays in imaging-discovery. The Atlas domain reads it on demand. The server's Zero Trust store remains authoritative for published Atlas claims. This view creates no public claims, generated datasets, new scheduled jobs or server writes.

## Agent entry

Use $imaging-datasets in Codex. Other agents can read this file and run the same Python 3 reader from the Atlas root.

~~~powershell
python -I -X utf8 scripts/imaging_registry.py --limit 3
python -I -X utf8 scripts/imaging_registry.py --scope all --contains 'phantom' --contains 'fantoom' --limit 5
~~~

Override --root with the imaging-discovery directory on another workstation. Default local source is C:/Projects/02_academia/studies/imaging-discovery. The read-only reader scans root, exports and discovery CSV/PSV inputs plus exports/events.json, studies.json, land.json and live record revisions in _runs/collector/registry.sqlite. Use --scope all --jsonl for every row. Pipe to a local screening program. Check exit status. Counts change during collection. Source row numbers are relative to a read. Keep durable identifiers alongside them. No archive is required.

## Local directory

From frontend run node imaging-local.mjs and open http://127.0.0.1:5187/directory?domain=imaging-datasets on this workstation. Stop with Ctrl+C. The launcher binds only to loopback. The standard site and production builds do not enable this domain. Refresh rereads the sources. The footer date refers to the domain release. The snapshot clock indicates the latest local read.

The interactive view shows four working layers. Selected uses discovery/selected.csv, Families uses discovery/families.csv, MRI leads uses discovery/mri01/combined.csv and Collector shows every live key and revision. Search across titles, links, DOI, evidence and review status. MRI filtering uses multilingual markers across original fields and MRI round membership. It can include false positives and miss indirect references. Use the full reader for research. Never sum overlapping layer counts as distinct cohorts. If primary evidence is absent, preserve uncertainty. Follow the Atlas Zero Trust review process before any future promotion.
