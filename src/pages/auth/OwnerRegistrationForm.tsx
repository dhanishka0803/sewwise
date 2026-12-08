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
  name: z.string().trim().min(2, 'Enter the owner’s full name'),
  businessName: z.string().trim().min(2, 'Enter your shop or business name'),
  phone: z.string().trim().min(7, 'Enter a valid mobile number'),
  email: z.string().trim().email('Enter a valid email address'),
  address: z.string().trim().min(3, 'Enter your shop address'),
  city: z.string().trim().min(2, 'Enter your city'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

const OwnerRegistrationForm: React.FC = () => {
  const { registerOwner } = useAuth();
  const navigate = useNavigate();
  const [logo, setLogo] = useState<string>();
  const [logoName, setLogoName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const readLogo = (file?: File) => {
    if (!file) {
      setLogo(undefined);
      setLogoName('');
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 700 * 1024) {
      toast.error('Choose a PNG, JPEG, or WebP logo smaller than 700 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogo(reader.result);
        setLogoName(file.name);
      }
    };
    reader.onerror = () => toast.error('Unable to read the selected logo.');
    reader.readAsDataURL(file);
  };

  const onSubmit = async ({ confirmPassword: _confirmPassword, ...data }: FormData) => {
    setIsLoading(true);
    try {
      await registerOwner({ ...data, logo });
      toast.success('Your shop account is ready.');
      navigate('/dashboard', { replace: true });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to create your shop account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Register Your Tailoring Shop" subtitle="Create an owner account and set up your shop.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="form-label" htmlFor="owner-name">Owner Full Name</label>
            <input id="owner-name" autoComplete="name" className="form-input" {...register('name')} />
            {errors.name && <p className="form-error" role="alert">{errors.name.message}</p>}
          </div>
          <div>
            <label className="form-label" htmlFor="shop-name">Shop / Business Name</label>
            <input id="shop-name" autoComplete="organization" className="form-input" {...register('businessName')} />
            {errors.businessName && <p className="form-error" role="alert">{errors.businessName.message}</p>}
          </div>
          <div>
            <label className="form-label" htmlFor="owner-phone">Mobile Number</label>
            <input id="owner-phone" type="tel" autoComplete="tel" className="form-input" {...register('phone')} />
            {errors.phone && <p className="form-error" role="alert">{errors.phone.message}</p>}
          </div>
          <div>
            <label className="form-label" htmlFor="owner-email">Email Address</label>
            <input id="owner-email" type="email" autoComplete="email" className="form-input" {...register('email')} />
            {errors.email && <p className="form-error" role="alert">{errors.email.message}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="form-label" htmlFor="shop-address">Shop Address</label>
            <input id="shop-address" autoComplete="street-address" className="form-input" {...register('address')} />
            {errors.address && <p className="form-error" role="alert">{errors.address.message}</p>}
          </div>
          <div>
            <label className="form-label" htmlFor="shop-city">City</label>
            <input id="shop-city" autoComplete="address-level2" className="form-input" {...register('city')} />
            {errors.city && <p className="form-error" role="alert">{errors.city.message}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="form-label" htmlFor="owner-password">Password</label>
            <div className="relative">
              <input id="owner-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" className="form-input pr-11" {...register('password')} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="form-error" role="alert">{errors.password.message}</p>}
          </div>
          <div>
            <label className="form-label" htmlFor="owner-confirm-password">Confirm Password</label>
            <input id="owner-confirm-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" className="form-input" {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="form-error" role="alert">{errors.confirmPassword.message}</p>}
          </div>
        </div>

        <div>
          <label className="form-label" htmlFor="shop-logo">Shop Logo <span className="font-normal text-ink-muted">(optional)</span></label>
          <input id="shop-logo" type="file" accept="image/png,image/jpeg,image/webp" className="form-input" onChange={(event) => readLogo(event.target.files?.[0])} />
          {logoName && <p className="mt-1 text-xs text-ink-muted">{logoName}</p>}
        </div>

        <button type="submit" disabled={isLoading} className="btn btn-primary w-full py-3">
          {isLoading ? 'Creating shop…' : 'Create My Shop Account'}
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

export default OwnerRegistrationForm;
