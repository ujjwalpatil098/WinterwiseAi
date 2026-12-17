import { AlertTriangle, ArrowLeft } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';

export default function NotFoundPage() {
  return (
    <>
      <PageHeader
        title="Page Not Found"
        description="The page you are looking for does not exist or may have moved."
        badge="404 Error"
        icon={AlertTriangle}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Card className="max-w-2xl">
          <span className="inline-flex items-center rounded-full bg-amber px-3 py-1 text-xs font-semibold text-ink">
            Coming Soon / Route Unavailable
          </span>
          <h2 className="mt-3 text-xl sm:text-2xl font-bold text-ink">
            We could not find that route
          </h2>
          <p className="mt-2 text-sm sm:text-base text-ink-muted leading-relaxed">
            Use the navigation bar above or return to the WinterWise AI home
            page to continue exploring.
          </p>
          <div className="mt-6">
            <Button to="/" variant="primary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Return to Home
            </Button>
          </div>
        </Card>
      </section>
    </>
  );
}
