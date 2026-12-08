import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../../components/layout/AuthLayout';

const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Enter your email or mobile number'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      await login(data.identifier, data.password);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Sign in failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in with your email or mobile number.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="form-label" htmlFor="login-identifier">Email or Mobile Number</label>
          <input
            id="login-identifier"
            type="text"
            placeholder="you@example.com or mobile number"
            autoComplete="username"
            className="form-input"
            {...register('identifier')}
          />
          {errors.identifier && <p className="form-error" role="alert">{errors.identifier.message}</p>}
        </div>

        <div>
          <label className="form-label" htmlFor="login-password">Password</label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="current-password"
              className="form-input pr-11"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded text-ink-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="form-error" role="alert">{errors.password.message}</p>}
        </div>

        <div className="text-right">
          <Link to="/forgot-password" className="text-sm text-rose hover:underline">Forgot password?</Link>
        </div>

        <button type="submit" disabled={isLoading} className="btn btn-primary w-full py-3">
          {isLoading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        New to SewWise?{' '}
        <Link to="/register" className="font-semibold text-rose hover:underline">Create an account</Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
