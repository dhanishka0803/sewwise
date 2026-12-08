import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SewWiseLogo from '../../assets/SewWiseLogo';

const ForgotPasswordPage: React.FC = () => (
  <div className="min-h-screen bg-bg flex items-center justify-center p-4">
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <Link to="/" className="inline-flex items-center gap-2">
          <SewWiseLogo size={32} />
        </Link>
      </div>

      <div className="card p-8">
        <h1 className="text-xl font-bold text-ink">Password reset unavailable</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Password reset email is not configured for this service. Contact your shop owner for help.
        </p>
        <Link
          to="/login"
          className="mt-6 flex items-center justify-center gap-2 text-sm text-rose transition-colors hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to login
        </Link>
      </div>
    </div>
  </div>
);

export default ForgotPasswordPage;
