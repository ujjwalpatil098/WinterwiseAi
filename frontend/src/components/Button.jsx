import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary: 'bg-winter-blue text-ink-light hover:bg-winter-blue/90 shadow-sm',
  secondary: 'bg-ice-blue text-navy hover:bg-ice-blue/80',
  accent: 'bg-amber text-ink hover:bg-amber/90 shadow-sm',
  cyan: 'bg-cyan text-ink hover:bg-cyan/90 shadow-sm',
  outline: 'border border-frost-gray bg-white text-ink hover:bg-ice-blue/40',
  ghost: 'text-ink-muted hover:text-ink hover:bg-ice-blue/40',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  type = 'button',
  className = '',
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer';

  const classes = `${baseClasses} ${VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] ?? SIZE_CLASSES.md} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
