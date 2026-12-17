export default function PageHeader({ title, description, badge, icon: Icon }) {
  return (
    <section className="bg-navy/35 backdrop-blur-[2px] border-b border-white/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="max-w-3xl">
          {badge && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-xs font-semibold tracking-wide text-ink-light mb-4">
              {badge}
            </span>
          )}
          <div className="flex items-center gap-3.5">
            {Icon && (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-winter-blue text-ink-light shadow-sm ring-1 ring-white/20">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            )}
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink-light">
              {title}
            </h1>
          </div>
          {description && (
            <p className="mt-3 text-base sm:text-lg text-ice-blue leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
