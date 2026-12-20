import {
  ArrowRight,
  Clock,
  Compass,
  Database,
  ExternalLink,
  Info,
  Layers,
  Target,
  Users,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import { DATA_SOURCES, TEAM_MEMBERS } from '../config/aboutConfig';

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About Us"
        description="The story, mission, and open data behind WinterWise AI — Your Intelligent Winter Companion."
        badge="Our Story"
        icon={Info}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Our Story & The Problem */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-lg sm:text-xl font-bold text-ink">Our Story</h2>
            <p className="mt-3 text-sm sm:text-base text-ink-muted leading-relaxed">
              WinterWise AI was built for a hackathon by two students who wanted
              a single, practical winter companion tailored to India. From
              sub-zero Himalayan valleys to foggy northern plains and mild
              coastal winters, we designed it to work for both major cities and
              small Indian villages.
            </p>
          </Card>

          <Card>
            <h2 className="text-lg sm:text-xl font-bold text-ink">The Problem</h2>
            <p className="mt-3 text-sm sm:text-base text-ink-muted leading-relaxed">
              Most weather apps only show raw numbers—temperature, humidity, or
              wind speed—without explaining what those numbers mean for your
              day. In India, winter conditions vary dramatically by region,
              making generic advice unhelpful.
            </p>
          </Card>
        </div>

        {/* Mission & Vision + Why WinterWise */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Target className="h-5 w-5 text-winter-blue" aria-hidden="true" />
              <h2 className="text-lg sm:text-xl font-bold text-ink">
                Mission &amp; Vision
              </h2>
            </div>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              Our mission is to turn live local weather into clear, honest
              guidance for everyday winter living, travel, and home readiness
              across all of India. Our vision is a fast, accessible companion
              that works reliably on any screen.
            </p>
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Compass className="h-5 w-5 text-winter-blue" aria-hidden="true" />
              <h2 className="text-lg sm:text-xl font-bold text-ink">
                Why WinterWise
              </h2>
            </div>
            <p className="text-sm sm:text-base text-ink font-medium leading-relaxed">
              Weather tells you <span className="text-winter-blue font-bold">what</span>{' '}
              the conditions are; we help with{' '}
              <span className="text-winter-blue font-bold">what to do next</span>—from
              clothing layers and home checklists to winter wellness and trip
              planning.
            </p>
          </Card>
        </div>

        {/* How It Works (Honest Architecture) */}
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Layers className="h-5 w-5 text-winter-blue" aria-hidden="true" />
            <h2 className="text-lg sm:text-xl font-bold text-ink">How It Works</h2>
          </div>
          <div className="space-y-2.5 text-sm sm:text-base text-ink-muted leading-relaxed">
            <p>
              Most recommendations across WinterWise—including Cold Advisories,
              Winter Impact Summaries, Preparation checklists, Lifestyle tips,
              and Travel matching—are <strong className="text-ink">rule-based</strong>{' '}
              and computed directly from live Open-Meteo forecasts.
            </p>
            <p>
              The <strong className="text-ink">AI Assistant</strong> calls a
              hosted open-weight model through the Groq API via AWS Lambda and
              Amazon API Gateway, with its API key stored only as a Lambda
              environment variable. When no assistant API URL is configured
              locally, it runs in fallback mode and labels replies as{' '}
              <span className="font-semibold text-ink">Demo reply, not AI</span>.
            </p>
          </div>
        </Card>

        {/* Data Sources & Credits */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Database className="h-5 w-5 text-winter-blue" aria-hidden="true" />
            <h2 className="text-lg sm:text-xl font-bold text-ink">
              Data Sources &amp; Credits
            </h2>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {DATA_SOURCES.map((source) => (
              <li
                key={source.name}
                className="rounded-xl border border-frost-gray bg-snow p-3.5 flex flex-col justify-between"
              >
                <div>
                  <div className="text-sm font-bold text-ink">{source.name}</div>
                  <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                    {source.purpose}
                  </p>
                </div>
                {source.url && (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-winter-blue hover:underline"
                  >
                    Visit source
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Card>

        {/* Team & Planned Features */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-5 w-5 text-winter-blue" aria-hidden="true" />
              <h2 className="text-lg sm:text-xl font-bold text-ink">The Team</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TEAM_MEMBERS.map((member) => (
                <div
                  key={member.id}
                  className="rounded-xl border border-frost-gray bg-snow p-4"
                >
                  <div className="text-sm font-bold text-ink">{member.name}</div>
                  <div className="text-xs text-ink-muted mt-0.5">{member.role}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Clock className="h-5 w-5 text-amber" aria-hidden="true" />
              <h2 className="text-lg sm:text-xl font-bold text-ink">
                Planned Features
              </h2>
            </div>
            <p className="text-sm text-ink-muted leading-relaxed">
              <strong className="text-ink">Login / Sign Up</strong> and{' '}
              <strong className="text-ink">My Account</strong> are currently
              planned for future stages to support saved Indian cities and
              personalized alert preferences.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button to="/weather" variant="primary" size="sm">
                Explore Winter Weather
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button to="/travel" variant="outline" size="sm">
                Explore Winter Travel
              </Button>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
}
