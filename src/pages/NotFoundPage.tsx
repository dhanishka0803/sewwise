import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import SewWiseLogo from '../assets/SewWiseLogo';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-8">
          <SewWiseLogo size={64} variant="icon" />
        </div>

        <h1 className="text-6xl font-bold mb-4" style={{ color: 'var(--ink)' }}>404</h1>
        <h2 className="text-2xl font-semibold text-ink-light mb-3">Page Not Found</h2>
        <p className="text-ink-muted mb-8 leading-relaxed">
          The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="btn-primary px-6 py-3"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
          <button
            onClick={() => window.history.back()}
            className="btn-secondary px-6 py-3"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
