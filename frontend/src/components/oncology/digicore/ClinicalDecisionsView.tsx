import { DC_CLINICAL } from '@/data/digicore';
import { Group } from './Sources';
import { TableBlock } from './TableBlock';

export function ClinicalDecisionsView() {
  return (
    <Group title="Where the image drives the next clinical step" count={DC_CLINICAL.length} open>
      <TableBlock
        rows={DC_CLINICAL}
        rowKey={(r) => `${r.tumour}-${r.image}`}
        columns={[
          { key: 'tumour', label: 'Tumour' },
          { key: 'image', label: 'Image' },
          { key: 'decision', label: 'Decision it drives', wide: true },
          { key: 'holders', label: 'Who holds the images' },
        ]}
      />
    </Group>
  );
}
