// Node scripts (scripts/export/buildDownloads.cjs) load data modules outside Vite,
// where import.meta.env is undefined; treat that as "not the local imaging mode".
export const localImaging = import.meta.env?.DEV === true && import.meta.env?.MODE === 'imaging';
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
