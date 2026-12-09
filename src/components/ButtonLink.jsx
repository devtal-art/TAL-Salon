import { Link } from 'react-router-dom';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-7 py-3 text-center text-label transition-colors duration-200';

const variants = {
  // Light backgrounds
  primary: 'bg-ink text-cream hover:bg-mocha',
  // Dark backgrounds
  gold: 'bg-gold text-ink hover:bg-cream',
  outlineLight: 'border border-cream/60 text-cream hover:border-gold hover:text-gold',
};

export default function ButtonLink({ to, variant = 'primary', className = '', children, ...rest }) {
  return (
    <Link to={to} className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {children}
    </Link>
  );
}
