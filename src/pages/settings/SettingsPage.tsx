import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card, { CardHeader } from '../../components/ui/Card';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Building2, User, Lock, Bell, Copy, Share2 } from 'lucide-react';

const SettingsPage: React.FC = () => {
  const { user, business } = useAuth();
  const [bizForm, setBizForm] = useState({
    name: business?.name || '',
    phone: business?.phone || '',
    email: business?.email || '',
    address: business?.address || '',
    city: business?.city || '',
    currency: business?.currency || 'INR',
    measurementUnit: business?.measurementUnit || 'inches',
  });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [isSavingBiz, setIsSavingBiz] = useState(false);
  const [isSavingPwd, setIsSavingPwd] = useState(false);

  const saveBusiness = async () => {
    setIsSavingBiz(true);
    try {
      await api.put('/business', bizForm);
      toast.success('Business settings saved');
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
    finally { setIsSavingBiz(false); }
  };

  const changePassword = async () => {
    if (pwdForm.newPassword !== pwdForm.confirmPassword) { toast.error("Passwords don't match"); return; }
    if (pwdForm.newPassword.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setIsSavingPwd(true);
    try {
      await api.put('/auth/change-password', { currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword });
      toast.success('Password changed successfully');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
    finally { setIsSavingPwd(false); }
  };

  const shopShareUrl = business?.shopCode
    ? `${window.location.origin}/register/customer?shopCode=${encodeURIComponent(business.shopCode)}`
    : '';

  const copyShopCode = async () => {
    if (!business?.shopCode) return;
    try {
      await navigator.clipboard.writeText(business.shopCode);
      toast.success('Shop code copied');
    } catch {
      toast.error('Unable to copy the shop code on this device.');
    }
  };

  const shareShop = async () => {
    if (!business?.shopCode || !shopShareUrl) return;
    const shareData = {
      title: `Connect with ${business.name} on SewWise`,
      text: `Use shop code ${business.shopCode} to request a connection with ${business.name}.`,
      url: shopShareUrl,
    };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(`${shareData.text}\n${shopShareUrl}`);
        toast.success('Shop link copied');
      }
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') return;
      toast.error('Unable to share the shop link on this device.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-ink">Settings</h1>
        <p className="text-sm text-ink-muted">Manage your business profile and preferences</p>
      </div>

      <Card padding="none">
        <Tabs defaultTab="business">
          <TabList className="px-4">
            <Tab id="business" icon={<Building2 className="w-4 h-4" />}>Business</Tab>
            <Tab id="profile" icon={<User className="w-4 h-4" />}>Profile</Tab>
            <Tab id="security" icon={<Lock className="w-4 h-4" />}>Security</Tab>
            <Tab id="notifications" icon={<Bell className="w-4 h-4" />}>Notifications</Tab>
          </TabList>

          <div className="p-5">
            <TabPanel id="business">
              <div className="space-y-4">
                <h3 className="section-title">Business Profile</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Business Name" value={bizForm.name} onChange={(e) => setBizForm((p) => ({ ...p, name: e.target.value }))} />
                  <Input label="Phone" value={bizForm.phone} onChange={(e) => setBizForm((p) => ({ ...p, phone: e.target.value }))} />
                  <Input label="Email" type="email" value={bizForm.email} onChange={(e) => setBizForm((p) => ({ ...p, email: e.target.value }))} />
                  <Input label="City" value={bizForm.city} onChange={(e) => setBizForm((p) => ({ ...p, city: e.target.value }))} />
                  <div>
                    <label className="form-label">Currency</label>
                    <select className="form-select" value={bizForm.currency} onChange={(e) => setBizForm((p) => ({ ...p, currency: e.target.value }))}>
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Measurement Unit</label>
                    <select className="form-select" value={bizForm.measurementUnit} onChange={(e) => setBizForm((p) => ({ ...p, measurementUnit: e.target.value }))}>
                      <option value="inches">Inches</option>
                      <option value="cm">Centimeters</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="form-label">Address</label>
                  <textarea className="form-textarea" rows={2} value={bizForm.address} onChange={(e) => setBizForm((p) => ({ ...p, address: e.target.value }))} />
                </div>
                <div className="flex justify-end">
                  <Button onClick={saveBusiness} loading={isSavingBiz}>Save Changes</Button>
                </div>
                <div className="border-t border-line pt-4">
                  <h3 className="section-title">Customer Shop Code</h3>
                  <p className="mt-1 text-sm text-ink-muted">
                    Customers can enter this code or use the link to request a connection. You must approve each request.
                  </p>
                  <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <code className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 py-2 font-mono text-sm text-ink break-all">
                      {business?.shopCode || 'Shop code unavailable'}
                    </code>
                    <div className="flex gap-2">
                      <Button type="button" variant="secondary" disabled={!business?.shopCode} onClick={copyShopCode} icon={<Copy className="h-4 w-4" />}>
                        Copy code
                      </Button>
                      <Button type="button" disabled={!business?.shopCode} onClick={shareShop} icon={<Share2 className="h-4 w-4" />}>
                        Share link
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </TabPanel>

            <TabPanel id="profile">
              <div className="space-y-4">
                <h3 className="section-title">Your Profile</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-surface-raised rounded-xl p-3">
                    <p className="text-xs text-ink-subtle">Name</p>
                    <p className="font-medium text-ink">{user?.name}</p>
                  </div>
                  <div className="bg-surface-raised rounded-xl p-3">
                    <p className="text-xs text-ink-subtle">Email</p>
                    <p className="font-medium text-ink">{user?.email}</p>
                  </div>
                  <div className="bg-surface-raised rounded-xl p-3">
                    <p className="text-xs text-ink-subtle">Role</p>
                    <p className="font-medium text-ink capitalize">{user?.role?.toLowerCase()}</p>
                  </div>
                </div>
              </div>
            </TabPanel>

            <TabPanel id="security">
              <div className="space-y-4">
                <h3 className="section-title">Change Password</h3>
                <Input label="Current Password" type="password" value={pwdForm.currentPassword} onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))} />
                <Input label="New Password" type="password" value={pwdForm.newPassword} onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))} hint="Minimum 8 characters" />
                <Input label="Confirm New Password" type="password" value={pwdForm.confirmPassword} onChange={(e) => setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))} />
                <div className="flex justify-end">
                  <Button onClick={changePassword} loading={isSavingPwd}>Update Password</Button>
                </div>
              </div>
            </TabPanel>

            <TabPanel id="notifications">
              <div className="space-y-4">
                <h3 className="section-title">Notification Preferences</h3>
                <p className="text-sm text-ink-muted">In-app notifications are always enabled. Future versions will support WhatsApp, SMS and Email notifications.</p>
                {[
                  { label: 'Order status updates', desc: 'When order status changes' },
                  { label: 'Payment reminders', desc: 'When balance is pending' },
                  { label: 'Delivery alerts', desc: 'When order is due or overdue' },
                  { label: 'Low stock warnings', desc: 'When inventory falls below minimum' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-3 rounded-xl bg-surface-raised">
                    <div>
                      <p className="text-sm font-medium text-ink">{item.label}</p>
                      <p className="text-xs text-ink-subtle">{item.desc}</p>
                    </div>
                    <div className="w-10 h-5 bg-ink rounded-full flex items-center px-0.5">
                      <div className="w-4 h-4 bg-surface rounded-full ml-auto" />
                    </div>
                  </div>
                ))}
              </div>
            </TabPanel>
          </div>
        </Tabs>
      </Card>
    </div>
  );
};

export default SettingsPage;
