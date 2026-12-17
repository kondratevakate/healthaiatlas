import type { ResearchDomain } from '@/types';

// Node scripts (scripts/export/buildDownloads.cjs) load data modules outside Vite,
// where import.meta.env is undefined; treat that as "not the local imaging mode".
export const localImaging = import.meta.env?.DEV === true && import.meta.env?.MODE === 'imaging';
// Defined here, not inline in domains.ts: tests/nav-overview.spec.ts reads the
// public domain list from the domains.ts source, and this one is local-only.
export const imagingDomain: ResearchDomain = {
  id: 'imaging-datasets',
  name: { en: 'Imaging Datasets', ar: 'بيانات التصوير الطبي' },
  subtitle: { en: 'Local research registry', ar: 'سجل البحوث المحلي' },
  color: '193 45% 31%',
  playerIds: [],
};
export type ImagingRow = {
  source: string; row: number; title: string; url: string; doi: string;
  status: string; note: string; mri: boolean;
};
export const layers = [
  ['discovery/selected.csv', 'Selected'],
  ['discovery/families.csv', 'Families'],
  ['discovery/mri01/combined.csv', 'MRI leads'],
  ['collector', 'Collector'],
] as const;
