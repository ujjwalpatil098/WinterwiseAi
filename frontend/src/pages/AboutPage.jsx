import {
  ArrowRight,
  Compass,
  Database,
  ExternalLink,
  Info,
  Layers,
  Server,
  Target,
  Users,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import {
  AWS_ARCHITECTURE,
  DATA_SOURCES,
  TEAM_MEMBERS,
} from '../config/aboutConfig';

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

        {/* How It Works */}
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
              The <strong className="text-ink">AI Assistant</strong> runs on AWS
              Lambda behind Amazon API Gateway and calls a hosted open-weight
              language model through the Groq API. Its API key is stored only on
              the Lambda. It uses the live weather of the selected place to give
              general winter guidance and does not provide medical diagnosis.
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

        {/* Team & Our AWS Architecture */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-5 w-5 text-winter-blue" aria-hidden="true" />
              <h2 className="text-lg sm:text-xl font-bold text-ink">The Team</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TEAM_MEMBERS.map((member) => (
                <div
                  key={member.id}
                  className="rounded-xl border border-frost-gray bg-snow p-4 space-y-1.5"
                >
                  <div className="text-sm font-bold text-ink">{member.name}</div>
                  <div className="text-xs font-semibold text-winter-blue">
                    {member.role}
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {member.summary}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Server className="h-5 w-5 text-winter-blue" aria-hidden="true" />
              <h2 className="text-lg sm:text-xl font-bold text-ink">
                Our AWS architecture
              </h2>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
              {AWS_ARCHITECTURE.map((item) => (
                <li
                  key={item.service}
                  className="rounded-xl border border-frost-gray bg-snow px-3.5 py-2.5"
                >
                  <div className="font-bold text-ink text-xs sm:text-sm">
                    {item.service}
                  </div>
                  <div className="text-xs text-ink-muted">{item.role}</div>
                </li>
              ))}
            </ul>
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
