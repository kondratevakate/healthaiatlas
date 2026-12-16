# Atlas home preview

Local design review only. This entry point is separate from the deployed application.
From frontend with dependencies installed, run:

```sh
node preview/build.mjs
python -B preview/atlas.py
```

Visit http://127.0.0.1:5191/. Set IMAGING_ROOT to an existing local imaging registry before starting Python to enable record browsing. No records ship with this preview. The server reads discovery/selected.csv, optional discovery/families.csv, discovery/mri01/combined.csv and a read-only collector database. Keep it on loopback.

The six illustrations keep their pastel backgrounds and coral marks. Hover or focus plays a single animation. Reduced motion leaves the illustrations still. The diagram uses the site's existing HeroDiagram component.
