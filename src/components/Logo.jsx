import logo from '../assets/brand/tal-logo-gold.svg';

// Gold TAL Salon logo, made for dark backgrounds (header and footer).
export default function Logo({ className = '' }) {
  return (
    <img
      src={logo}
      alt="TAL Salon – Beauty Salon"
      width="1353"
      height="552"
      className={`h-auto ${className}`}
    />
  );
}
