import React from 'react';

interface LogoProps {
  size?: number;
  variant?: 'full' | 'icon';
  theme?: 'light' | 'dark';
  className?: string;
}

const SewWiseLogo: React.FC<LogoProps> = ({
  size = 40,
  variant = 'full',
  theme = 'light',
  className = '',
}) => {
  const icon = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      role={variant === 'icon' ? 'img' : undefined}
      aria-label={variant === 'icon' ? 'SewWise' : undefined}
      aria-hidden={variant === 'icon' ? undefined : true}
      className="shrink-0"
    >
      <rect width="40" height="40" rx="10" fill="#FBF3F6" />
      <line
        x1="10"
        y1="30"
        x2="26"
        y2="10"
        stroke="#3A1F36"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse
        cx="26.2"
        cy="10.2"
        rx="2.8"
        ry="1.5"
        transform="rotate(-55 26.2 10.2)"
        stroke="#3A1F36"
        strokeWidth="1.5"
        fill="#FBF3F6"
      />
      <path
        d="M10 30 Q16 23 20 26 Q24 29.5 29 23"
        stroke="#C8456F"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );

  if (variant === 'icon') {
    return <span className={`inline-flex ${className}`}>{icon}</span>;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {icon}
      <span
        className="whitespace-nowrap"
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontWeight: 600,
          fontSize: `${Math.round(size * 0.45)}px`,
          color: theme === 'dark' ? 'var(--surface)' : 'var(--aubergine)',
          letterSpacing: '-0.02em',
          lineHeight: 1,
        }}
      >
        SewWise
      </span>
    </span>
  );
};

export default SewWiseLogo;
