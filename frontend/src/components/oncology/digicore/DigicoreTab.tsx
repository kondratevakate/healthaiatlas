import { DC_CENTRES, DC_ORG_MAP, DC_SOURCE } from '@/data/digicore';
import { CentresView } from './CentresView';
import { ClinicalDecisionsView } from './ClinicalDecisionsView';
import { MapView } from './MapView';
import { RulesView } from './RulesView';
import { UseCasesView } from './UseCasesView';

// The DIGICORE page lives inside the Oncology hub as one tab. Sections follow
// the decision board's order: context, constraints, decision, sources.
// The candidate-study matrix is the owner's private tool and is not published
// (removed in 0539bd7); this tab only renders rows that carry checked sources.
export function DigicoreTab() {
  return (
    <div>
      <p
        className="mb-8 text-xs text-muted-foreground"
        title="Rows whose sources were not opened and checked are not shown."
      >
        Data: {DC_SOURCE.workshop} and public sources · {DC_CENTRES.length} centres ·{' '}
        {DC_ORG_MAP.length} organisations · checked sources only
      </p>

      <section className="mb-10">
        <h2 className="heading-serif-sm mb-4">Context</h2>
        <UseCasesView />
      </section>

      <section className="mb-10">
        <h2 className="heading-serif-sm mb-4">Constraints</h2>
        <CentresView />
        <RulesView />
      </section>

      <section className="mb-10">
        <h2 className="heading-serif-sm mb-1">Decision</h2>
        <p className="mb-4 text-xs text-muted-foreground">
          The clinical decisions an image can drive, and who holds the images.
        </p>
        <ClinicalDecisionsView />
      </section>

      <section>
        <h2 className="heading-serif-sm mb-4">Sources</h2>
        <MapView />
      </section>
    </div>
  );
}
