import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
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
  email: z.union([z.string().trim().email('Enter a valid email address'), z.literal('')]).optional(),
  invitationCode: z.string().optional(),
  shopCode: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

const CustomerRegistrationForm: React.FC = () => {
  const { registerCustomer } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialShopCode = searchParams.get('shopCode')?.trim() || '';
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { shopCode: initialShopCode },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      await registerCustomer({
        name: data.name,
        phone: data.phone,
        email: data.email || undefined,
        password: data.password,
        invitationCode: data.invitationCode?.trim() || undefined,
        shopCode: data.shopCode?.trim().toUpperCase() || undefined,
      });
      toast.success(data.shopCode?.trim() ? 'Account created. Your shop connection request is awaiting approval.' : 'Your customer account is ready.');
      navigate('/customer-portal', { replace: true });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to create your account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Create Your Customer Account" subtitle="Create an account to view your tailoring orders and receive updates.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="form-label" htmlFor="customer-name">Full Name</label>
          <input id="customer-name" autoComplete="name" className="form-input" {...register('name')} />
          {errors.name && <p className="form-error" role="alert">{errors.name.message}</p>}
        </div>
        <div>
          <label className="form-label" htmlFor="customer-phone">Mobile Number</label>
          <input id="customer-phone" type="tel" autoComplete="tel" className="form-input" {...register('phone')} />
          {errors.phone && <p className="form-error" role="alert">{errors.phone.message}</p>}
        </div>
        <div>
          <label className="form-label" htmlFor="customer-email">Email Address <span className="font-normal text-ink-muted">(optional)</span></label>
          <input id="customer-email" type="email" autoComplete="email" className="form-input" {...register('email')} />
          {errors.email && <p className="form-error" role="alert">{errors.email.message}</p>}
        </div>
        <div>
          <label className="form-label" htmlFor="customer-invitation">Customer Link Code <span className="font-normal text-ink-muted">(optional)</span></label>
          <input id="customer-invitation" autoComplete="off" className="form-input" {...register('invitationCode')} />
          <p className="mt-1 text-xs text-ink-muted">Use this only if your tailor issued a customer-record link code.</p>
        </div>
        <div>
          <label className="form-label" htmlFor="customer-shop-code">Shop Code <span className="font-normal text-ink-muted">(optional)</span></label>
          <input id="customer-shop-code" autoComplete="off" className="form-input" {...register('shopCode')} />
          <p className="mt-1 text-xs text-ink-muted">Enter a shop code to send a connection request for owner approval.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="form-label" htmlFor="customer-password">Password</label>
            <div className="relative">
              <input id="customer-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" className="form-input pr-11" {...register('password')} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="form-error" role="alert">{errors.password.message}</p>}
          </div>
          <div>
            <label className="form-label" htmlFor="customer-confirm-password">Confirm Password</label>
            <input id="customer-confirm-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" className="form-input" {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="form-error" role="alert">{errors.confirmPassword.message}</p>}
          </div>
        </div>
        <button type="submit" disabled={isLoading} className="btn btn-primary w-full py-3">
          {isLoading ? 'Creating account…' : 'Create Customer Account'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-muted">
        <Link to="/register" className="text-rose hover:underline">Choose a different account type</Link>
        <span className="mx-2">·</span>
        <Link to="/login?role=CUSTOMER" className="text-rose hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
};

export default CustomerRegistrationForm;
