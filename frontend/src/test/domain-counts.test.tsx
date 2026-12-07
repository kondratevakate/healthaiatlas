// domain-counts.test.ts ─────────────────────────────────────────────────────
//
// Regression guard for the legacy per-domain org counts (task 33, item 2).
//
// `domains.ts` carries `playerIds` — a short curated list of Directory players
// per hub. It is NOT an org inventory: hubs whose content lives in their own
// data files (Biosecurity, AI Life Sciences, DIGICORE) have `playerIds: []`,
// and the older hubs carry three curated ids. Rendering `playerIds.length`
// as "3 orgs" / "0" in the navigation and on the domain diagram therefore
// showed numbers that contradict the hubs themselves (Biosecurity 0, Oncology 3).
//
// The counts were removed from:
//   • components/layout/Header.tsx      — the Domains dropdown (desktop + mobile)
//   • components/home/SystemDiagram.tsx — the "N orgs" node sublabel
//   • pages/Directory.tsx               — the bare count on the domain chips
//
// `playerIds` itself stays: it drives the Directory's player filter.
// ────────────────────────────────────────────────────────────────────────────

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SystemDiagram } from '@/components/home/SystemDiagram';
import { domains } from '@/data/domains';

const PROJECT_ROOT = join(__dirname, '..');

const SURFACES = [
  'components/layout/Header.tsx',
  'components/home/SystemDiagram.tsx',
  'pages/Directory.tsx',
];

describe('no legacy per-domain org counts in the UI', () => {
  it.each(SURFACES)('%s does not render playerIds.length', (file) => {
    const src = readFileSync(join(PROJECT_ROOT, file), 'utf8');
    expect(src).not.toMatch(/playerIds\??\.length/);
  });

  it('SystemDiagram renders domain labels without "N orgs" sublabels', () => {
    const { container } = render(
      <MemoryRouter>
        <SystemDiagram domains={domains} activeDomainId="overview" onDomainClick={() => {}} />
      </MemoryRouter>,
    );
    const svgText = Array.from(container.querySelectorAll('text'))
      .map((node) => node.textContent ?? '')
      .join(' | ');
    expect(svgText).not.toMatch(/\borgs\b/);
    // The diagram still names every domain hub.
    const hub = domains.find((d) => d.id === 'oncology');
    expect(hub).toBeDefined();
    expect(svgText).toContain(hub!.name.en);
  });
});
