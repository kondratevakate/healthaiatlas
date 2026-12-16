import { build } from 'esbuild'
await build({
  entryPoints: ['preview/orbits.tsx'],
  outfile: 'preview/orbits.js',
  bundle: true, minify: true, jsx: 'automatic', platform: 'browser'
})
