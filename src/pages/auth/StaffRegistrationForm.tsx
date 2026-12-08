import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../components/layout/AuthLayout';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  phone: z.string().trim().min(7, 'Enter a valid mobile number'),
  email: z.string().trim().email('Enter a valid email address'),
  invitationCode: z.string().trim().min(1, 'Enter the invitation code from your shop owner'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

const StaffRegistrationForm: React.FC = () => {
  const { registerStaff } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      await registerStaff({
        name: data.name,
        phone: data.phone,
        email: data.email,
        password: data.password,
        invitationCode: data.invitationCode,
      });
      toast.success('You have joined the shop.');
      navigate('/dashboard', { replace: true });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to join this shop.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Join a Tailoring Shop" subtitle="Enter the invitation details provided by your shop owner.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="form-label" htmlFor="staff-name">Full Name</label>
          <input id="staff-name" autoComplete="name" className="form-input" {...register('name')} />
          {errors.name && <p className="form-error" role="alert">{errors.name.message}</p>}
        </div>
        <div>
          <label className="form-label" htmlFor="staff-phone">Mobile Number</label>
          <input id="staff-phone" type="tel" autoComplete="tel" className="form-input" {...register('phone')} />
          {errors.phone && <p className="form-error" role="alert">{errors.phone.message}</p>}
        </div>
        <div>
          <label className="form-label" htmlFor="staff-email">Email Address</label>
          <input id="staff-email" type="email" autoComplete="email" className="form-input" {...register('email')} />
          {errors.email && <p className="form-error" role="alert">{errors.email.message}</p>}
        </div>
        <div>
          <label className="form-label" htmlFor="staff-invitation">Shop Invitation Code</label>
          <input id="staff-invitation" autoComplete="off" className="form-input" {...register('invitationCode')} />
          {errors.invitationCode && <p className="form-error" role="alert">{errors.invitationCode.message}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="form-label" htmlFor="staff-password">Password</label>
            <div className="relative">
              <input id="staff-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" className="form-input pr-11" {...register('password')} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="form-error" role="alert">{errors.password.message}</p>}
          </div>
          <div>
            <label className="form-label" htmlFor="staff-confirm-password">Confirm Password</label>
            <input id="staff-confirm-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" className="form-input" {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="form-error" role="alert">{errors.confirmPassword.message}</p>}
          </div>
        </div>
        <button type="submit" disabled={isLoading} className="btn btn-primary w-full py-3">
          {isLoading ? 'Joining shop…' : 'Join Shop'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-muted">
        <Link to="/register" className="text-rose hover:underline">Choose a different account type</Link>
        <span className="mx-2">·</span>
        <Link to="/login" className="text-rose hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
};

export default StaffRegistrationForm;
