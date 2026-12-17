import { Clock, ArrowRight } from 'lucide-react';
import Button from './Button';
import Card from './Card';
import PageHeader from './PageHeader';

export default function PlaceholderPage({
  title,
  description,
  badge = 'Stage 1 Preview',
  icon: Icon,
  isHome = false,
}) {
  return (
    <>
      <PageHeader
        title={title}
        description={description}
        badge={badge}
        icon={Icon}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Card className="max-w-3xl">
          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber text-ink shadow-sm">
              <Clock className="h-6 w-6" aria-hidden="true" />
            </div>

            <div className="flex-1">
              <span className="inline-flex items-center rounded-full bg-cyan/25 px-3 py-1 text-xs font-semibold text-ink">
                Coming Soon
              </span>
              <h2 className="mt-3 text-xl sm:text-2xl font-bold text-ink">
                {title} is under development
              </h2>
              <p className="mt-2 text-sm sm:text-base text-ink-muted leading-relaxed">
                This section is part of the WinterWise AI Stage 1 foundation.
                Interactive features and live insights will be added in upcoming
                stages.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                {!isHome ? (
                  <Button to="/" variant="primary">
                    Back to Home
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                ) : (
                  <Button to="/weather" variant="primary">
                    Explore Winter Weather
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                )}
                <Button to="/about" variant="outline">
                  About WinterWise AI
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </section>
    </>
  );
}
