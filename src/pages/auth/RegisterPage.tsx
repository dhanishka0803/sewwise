import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Scissors, Store, UserRound } from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';
import OwnerRegistrationForm from './OwnerRegistrationForm';
import StaffRegistrationForm from './StaffRegistrationForm';
import CustomerRegistrationForm from './CustomerRegistrationForm';

const roles = [
  {
    path: 'owner',
    title: 'Tailor / Shop Owner',
    description: 'Register your tailoring shop and manage your business.',
    action: 'Register My Shop',
    icon: <Store className="h-6 w-6" />,
  },
  {
    path: 'staff',
    title: 'Staff',
    description: 'Join an existing tailoring shop and manage assigned work.',
    action: 'Join a Shop',
    icon: <Scissors className="h-6 w-6" />,
  },
  {
    path: 'customer',
    title: 'Customer',
    description: 'Create an account to view and track your tailoring orders.',
    action: 'Create Customer Account',
    icon: <UserRound className="h-6 w-6" />,
  },
];

const RoleSelection: React.FC = () => (
  <AuthLayout title="Create your SewWise account" subtitle="Choose how you want to use SewWise.">
    <div className="space-y-3">
      {roles.map((role) => (
        <Link
          key={role.path}
          to={`/register/${role.path}`}
          className="group flex items-center gap-4 rounded-xl border border-pink-soft bg-surface p-4 transition-colors hover:border-rose focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blush text-rose">
            {role.icon}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-aubergine">{role.title}</span>
            <span className="mt-1 block text-sm text-ink-muted">{role.description}</span>
            <span className="mt-2 block text-sm font-semibold text-rose sm:hidden">{role.action}</span>
          </span>
          <span className="hidden shrink-0 text-sm font-semibold text-rose sm:block">{role.action}</span>
        </Link>
      ))}
    </div>
    <p className="mt-6 text-center text-sm text-ink-muted">
      Already have an account? <Link to="/login" className="font-semibold text-rose hover:underline">Sign in</Link>
    </p>
  </AuthLayout>
);

const RegisterPage: React.FC = () => {
  const { role } = useParams();
  if (role === 'owner') return <OwnerRegistrationForm />;
  if (role === 'staff') return <StaffRegistrationForm />;
  if (role === 'customer') return <CustomerRegistrationForm />;
  return <RoleSelection />;
};

export default RegisterPage;
