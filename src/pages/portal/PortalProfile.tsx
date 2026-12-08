import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Mail, LogOut, Phone } from 'lucide-react';
import { getInitials } from '../../utils';
import api from '../../services/api';
import toast from 'react-hot-toast';

const PortalProfile: React.FC = () => {
  const { user, logout } = useAuth();
  const [invitationCode, setInvitationCode] = useState('');
  const [isLinking, setIsLinking] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const linkShopAccount = async () => {
    if (!invitationCode.trim()) {
      toast.error('Enter the invitation code from your tailor.');
      return;
    }
    setIsLinking(true);
    try {
      const response = await api.post('/portal/claim-invitation', { invitationCode: invitationCode.trim() });
      toast.success(`Connected to ${response.data.data.customerName}.`);
      setInvitationCode('');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to link this shop account.');
    } finally {
      setIsLinking(false);
    }
  };

  const changePassword = async () => {
    if (passwords.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error("Passwords don't match.");
      return;
    }
    setIsChangingPassword(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password updated.');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to update your password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="page-title">My Profile</h1>

      <Card padding="md">
        <div className="mb-4 flex min-w-0 items-center gap-4">
          <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full border-2 border-line bg-bg text-xl font-bold text-brand">
            {user ? getInitials(user.name) : 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-lg font-bold text-ink">{user?.name}</p>
            <p className="text-sm text-ink-muted capitalize">{user?.role?.toLowerCase()}</p>
          </div>
        </div>
        <div className="space-y-3">
          {[
            { icon: <Phone className="w-4 h-4" />, label: 'Mobile Number', value: user?.phone },
            { icon: <Mail className="w-4 h-4" />, label: 'Email', value: user?.email },
          ].map((item) => (
            <div key={item.label} className="flex min-w-0 items-center gap-3 rounded-xl border border-line bg-bg p-3 text-sm">
              <span className="text-brand">{item.icon}</span>
              <div className="min-w-0">
                <p className="text-xs text-ink-subtle">{item.label}</p>
                <p className="break-all font-medium text-ink">{item.value || '—'}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card padding="md">
        <h2 className="mb-1 font-semibold text-ink">Link another tailoring shop</h2>
        <p className="mb-3 text-sm text-ink-muted">Enter a one-time code provided by a shop to connect an existing customer record.</p>
        <label className="form-label" htmlFor="shop-link-code">Shop link code</label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="shop-link-code"
            value={invitationCode}
            onChange={(event) => setInvitationCode(event.target.value)}
            autoComplete="off"
            className="form-input min-w-0"
          />
          <Button onClick={linkShopAccount} loading={isLinking}>Link Shop</Button>
        </div>
      </Card>

      <Card padding="md">
        <h2 className="mb-3 font-semibold text-ink">Account security</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="form-label" htmlFor="current-password">Current Password</label>
            <input id="current-password" type="password" autoComplete="current-password" className="form-input" value={passwords.currentPassword} onChange={(event) => setPasswords((current) => ({ ...current, currentPassword: event.target.value }))} />
          </div>
          <div>
            <label className="form-label" htmlFor="new-password">New Password</label>
            <input id="new-password" type="password" autoComplete="new-password" className="form-input" value={passwords.newPassword} onChange={(event) => setPasswords((current) => ({ ...current, newPassword: event.target.value }))} />
          </div>
          <div>
            <label className="form-label" htmlFor="confirm-new-password">Confirm New Password</label>
            <input id="confirm-new-password" type="password" autoComplete="new-password" className="form-input" value={passwords.confirmPassword} onChange={(event) => setPasswords((current) => ({ ...current, confirmPassword: event.target.value }))} />
          </div>
        </div>
        <div className="mt-3 flex justify-end">
          <Button onClick={changePassword} loading={isChangingPassword}>Update Password</Button>
        </div>
      </Card>

      <div className="rounded-xl border border-line bg-surface p-4 text-sm text-ink-muted">
        <p className="mb-1 font-semibold text-ink">Profile updates</p>
        <p className="text-xs">Ask your tailor to update your contact details or measurement record.</p>
      </div>

      <Button onClick={logout} variant="secondary" className="w-full">
        <LogOut className="w-4 h-4" />
        Sign out
      </Button>
    </div>
  );
};

export default PortalProfile;
