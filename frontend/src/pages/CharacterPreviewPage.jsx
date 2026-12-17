import { Smile } from 'lucide-react';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import StorybookChild from '../components/illustrations/StorybookChild';

const CHARACTER_OPTIONS = [
  {
    id: 'girl',
    label: 'Option A — Girl Character',
    subtitle: 'Twin braids, rose-red knitted sweater, blue pom-pom cap, scarf & boots',
  },
  {
    id: 'boy',
    label: 'Option B — Boy Character',
    subtitle: 'Glossy side-parted hair, cobalt knitted sweater, teal pom-pom cap, scarf & boots',
  },
];

const EXPRESSIONS = [
  { id: 'happy', label: 'Happy' },
  { id: 'surprised', label: 'Surprised' },
  { id: 'relaxed', label: 'Relaxed' },
];

export default function CharacterPreviewPage() {
  return (
    <>
      <PageHeader
        title="Character Design Preview"
        description="Temporary preview of our original storybook Indian child character options and expressions."
        badge="Temporary Preview"
        icon={Smile}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {CHARACTER_OPTIONS.map((option) => (
          <Card key={option.id} padding="p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-ink">
                {option.label}
              </h2>
              <p className="text-sm text-ink-muted mt-1">{option.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {EXPRESSIONS.map((expr) => (
                <div
                  key={expr.id}
                  className="rounded-2xl border border-frost-gray bg-gradient-to-b from-[#DCEEFF] to-[#F8FAFC] p-5 flex flex-col items-center"
                >
                  <svg
                    viewBox="0 0 200 198"
                    className="w-full max-w-[240px] h-auto"
                    role="img"
                    aria-label={`${option.label} with ${expr.label.toLowerCase()} expression`}
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <StorybookChild
                      variant={option.id}
                      expression={expr.id}
                      hat
                      scarf
                    />
                  </svg>
                  <span className="mt-3 inline-flex items-center rounded-full bg-white border border-frost-gray px-3.5 py-1 text-xs font-semibold text-navy shadow-xs">
                    {expr.label}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </section>
    </>
  );
}
