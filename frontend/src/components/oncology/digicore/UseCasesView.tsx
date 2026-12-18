import { DC_USE_CASES } from '@/data/digicore';
import { Group } from './Sources';
import { TableBlock } from './TableBlock';

export function UseCasesView() {
  return (
    <Group title="Use cases brought to the workshop" count={DC_USE_CASES.length} open>
      <TableBlock
        rows={DC_USE_CASES}
        rowKey={(r, i) => `${i}-${r.organisation}`}
        columns={[
          { key: 'useCase', label: 'Use case', wide: true },
          { key: 'organisation', label: 'Organisation' },
          { key: 'tumour', label: 'Tumour' },
          { key: 'imaging', label: 'Imaging in it' },
        ]}
      />
    </Group>
  );
}
