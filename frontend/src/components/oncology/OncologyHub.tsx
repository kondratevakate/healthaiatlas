import { HubShell } from '@/components/shared/HubShell';
import { DigicoreTab } from './digicore';
import { LandscapeView } from './LandscapeView';
import { PharmaMatrixView } from './PharmaMatrixView';

interface OncologyHubProps {
  /** Tab to open on mount; set by the Directory for the legacy
   *  /directory?domain=digicore link, which now lands on the DIGICORE tab. */
  defaultView?: string;
}

export function OncologyHub({ defaultView }: OncologyHubProps) {
  return (
    <HubShell
      domainId="oncology"
      defaultView={defaultView}
      views={[
        {
          id: 'landscape',
          label: 'Cancer AI Landscape',
          description:
            'Time-series bubble view of oncology AI vendors, products and milestones. Best for spotting active areas and recent activity.',
          render: () => <LandscapeView />,
        },
        {
          id: 'pharma',
          label: 'Pharma & Product Benchmark',
          description:
            'Matrix of which AI vendors each top-20 pharma uses across the value chain (R&D, Trials, Patient, Evidence, Ops). Click any cell for vendor detail; hatched cells are market gaps with no AI vendor yet.',
          render: () => <PharmaMatrixView />,
        },
        {
          id: 'beating-cancer',
          label: 'Beating Cancer in the EU',
          description:
            'One problem, many players: which imaging plus clinical-data study the DIGICORE federated oncology network can run',
          render: () => <DigicoreTab />,
        },
      ]}
    />
  );
}
