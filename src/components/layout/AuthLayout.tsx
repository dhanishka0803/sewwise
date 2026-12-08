import React from 'react';
import { Link } from 'react-router-dom';
import SewWiseLogo from '../../assets/SewWiseLogo';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ title, subtitle, children }) => (
  <div className="min-h-screen bg-bg lg:grid lg:grid-cols-2">
    <main className="flex min-h-screen flex-col px-6 py-8 sm:px-10 lg:px-16 xl:px-24">
      <Link to="/" className="w-fit" aria-label="SewWise home">
        <SewWiseLogo size={44} />
      </Link>
      <div className="flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-md">
          <header className="mb-8">
            <h1 className="text-3xl font-semibold text-ink">{title}</h1>
            <p className="mt-2 text-sm text-ink-muted">{subtitle}</p>
          </header>
          {children}
        </div>
      </div>
    </main>

    <aside className="auth-panel relative hidden min-h-screen overflow-hidden lg:flex lg:items-center lg:justify-center lg:p-12">
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 640 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id="auth-measure-ticks"
            width="56"
            height="56"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(42)"
          >
            <path
              d="M8 0v16M20 0v8M32 0v16M44 0v8"
              fill="none"
              stroke="var(--mauve)"
              strokeOpacity="0.16"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#auth-measure-ticks)" />
        <path
          d="M-80 700C120 560 220 860 440 700s320-20 440-120"
          fill="none"
          stroke="var(--mauve)"
          strokeOpacity="0.08"
          strokeWidth="1"
        />
      </svg>
      <p className="relative max-w-lg text-center font-display text-4xl font-semibold leading-tight text-white xl:text-5xl">
        Every fitting, remembered.
      </p>
    </aside>
  </div>
);

export default AuthLayout;
