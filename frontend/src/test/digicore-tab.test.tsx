// digicore-tab.test.tsx ──────────────────────────────────────────────────────
//
// The DIGICORE page is the 'Beating Cancer in the EU' tab inside the Oncology
// hub (task 33, item 3). Old links still carry /directory?domain=digicore, so
// the Directory must resolve that parameter to the Oncology hub with that tab
// open. This test renders the Directory at the legacy URL and checks the tab.
// ────────────────────────────────────────────────────────────────────────────

import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Suspense, type PropsWithChildren } from 'react';

beforeAll(() => {
  class StubObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  const w = window as unknown as Record<string, unknown>;
  w.IntersectionObserver ??= StubObserver;
  w.ResizeObserver ??= StubObserver;
  window.scrollTo = () => {};
});

afterEach(() => cleanup());

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    language: 'en',
    setLanguage: () => {},
    t: (key: string) => key,
  }),
  LanguageProvider: ({ children }: PropsWithChildren) => <>{children}</>,
}));

vi.mock('@/components/auth', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('@/components/auth');
  return {
    ...actual,
    useAuth: () => ({ user: null, signIn: () => {}, signOut: () => {} }),
    AuthProvider: ({ children }: PropsWithChildren) => <>{children}</>,
  };
});

function renderDirectory(url: string) {
  return import('@/pages/Directory').then(({ default: Directory }) =>
    render(
      <MemoryRouter initialEntries={[url]}>
        <Suspense fallback={<div>loading</div>}>
          <Directory />
        </Suspense>
      </MemoryRouter>,
    ),
  );
}

describe('DIGICORE legacy URL opens the Oncology hub tab', () => {
  it('/directory?domain=digicore renders Oncology with "Beating Cancer in the EU" active', async () => {
    await renderDirectory('/directory?domain=digicore');

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Oncology');

    const tab = screen.getByRole('tab', { name: /Beating Cancer in the EU/ });
    expect(tab.getAttribute('data-state')).toBe('active');

    const panel = screen.getByRole('tabpanel');
    const text = within(panel).getByText('Context').closest('section')?.textContent ?? '';
    expect(text).toContain('Use cases brought to the workshop');
  }, 20000);

  it('/directory?domain=oncology opens the hub on its first tab', async () => {
    await renderDirectory('/directory?domain=oncology');

    const tab = screen.getByRole('tab', { name: /Cancer AI Landscape/ });
    expect(tab.getAttribute('data-state')).toBe('active');
  }, 20000);
});
