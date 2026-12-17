export default function PageHeader({ title, description, badge, icon: Icon }) {
  return (
    <section className="bg-white/60 backdrop-blur-sm border-b border-white/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="max-w-3xl">
          {badge && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-frost-gray px-3 py-1 text-xs font-semibold tracking-wide text-navy mb-4 shadow-xs">
              {badge}
            </span>
          )}
          <div className="flex items-center gap-3.5">
            {Icon && (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-winter-blue text-ink-light shadow-sm">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            )}
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              {title}
            </h1>
          </div>
          {description && (
            <p className="mt-3 text-base sm:text-lg text-ink-muted leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
