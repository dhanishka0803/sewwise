import React, { FormEvent, useEffect, useState } from 'react';
import { Ban, CheckCircle, Clock3, Copy, Mail, Phone, Share2, Store, UserPlus, Users, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import LoadingState from '../../components/ui/LoadingState';

type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'REVOKED';

interface StaffMember {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
}

interface ShopSummary {
  id: string;
  name: string;
}

interface StaffInvitation {
  id: string;
  inviteeName: string | null;
  inviteeEmail: string | null;
  inviteePhone: string | null;
  expiresAt: string;
  usedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
  status: InvitationStatus;
}

interface GeneratedInvitation extends StaffInvitation {
  code: string;
  businessId: string;
  businessName: string;
}

const statusDetails: Record<InvitationStatus, { label: string; className: string; icon: React.ReactNode }> = {
  PENDING: { label: 'Pending', className: 'text-brand bg-blush', icon: <Clock3 className="h-4 w-4" /> },
  ACCEPTED: { label: 'Accepted', className: 'text-ok bg-bg', icon: <CheckCircle className="h-4 w-4" /> },
  EXPIRED: { label: 'Expired', className: 'text-muted bg-bg', icon: <XCircle className="h-4 w-4" /> },
  REVOKED: { label: 'Revoked', className: 'text-risk bg-bg', icon: <Ban className="h-4 w-4" /> },
};

const StaffManagementPage: React.FC = () => {
  const [business, setBusiness] = useState<ShopSummary | null>(null);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [invitations, setInvitations] = useState<StaffInvitation[]>([]);
  const [generatedInvitation, setGeneratedInvitation] = useState<GeneratedInvitation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [invitee, setInvitee] = useState({ name: '', email: '', phone: '' });

  useEffect(() => {
    void loadTeam();
  }, []);

  const loadTeam = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    try {
      const [staffResponse, invitationResponse] = await Promise.all([
        api.get('/staff'),
        api.get('/staff/invitations'),
      ]);
      if (staffResponse.data.success) {
        setStaff((staffResponse.data.data as Array<StaffMember & { role: string }>)
          .filter((member) => member.role === 'STAFF'));
      }
      if (invitationResponse.data.success) {
        setBusiness(invitationResponse.data.data.business);
        setInvitations(invitationResponse.data.data.invitations);
      }
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to load staff management.');
    } finally {
      if (showLoading) setIsLoading(false);
    }
  };

  const createInvitation = async (event: FormEvent) => {
    event.preventDefault();
    if (invitee.name.trim().length < 2) {
      toast.error('Enter the staff member’s name.');
      return;
    }

    setIsCreating(true);
    try {
      const response = await api.post('/staff/invitations', {
        name: invitee.name.trim(),
        email: invitee.email.trim() || undefined,
        phone: invitee.phone.trim() || undefined,
      });
      setGeneratedInvitation(response.data.data);
      setInvitee({ name: '', email: '', phone: '' });
      setIsInviteOpen(false);
      toast.success('Invitation created. Share the code with your staff member.');
      await loadTeam(false);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to create the staff invitation.');
    } finally {
      setIsCreating(false);
    }
  };

  const copyCode = async () => {
    if (!generatedInvitation) return;
    try {
      await navigator.clipboard.writeText(generatedInvitation.code);
      toast.success('Invitation code copied.');
    } catch {
      toast.error('Unable to copy the code. Select and copy it manually.');
    }
  };

  const shareCode = async () => {
    if (!generatedInvitation) return;
    const message = `Join ${generatedInvitation.businessName} on SewWise with invitation code ${generatedInvitation.code}. It expires ${new Date(generatedInvitation.expiresAt).toLocaleString()}.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `Staff invitation for ${generatedInvitation.businessName}`, text: message });
        return;
      }
      await navigator.clipboard.writeText(message);
      toast.success('Sharing is unavailable here; invitation details copied instead.');
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      toast.error(error instanceof Error ? error.message : 'Unable to share the invitation.');
    }
  };

  const revokeInvitation = async (invitationId: string) => {
    setRevokingId(invitationId);
    try {
      await api.delete(`/staff/invitations/${encodeURIComponent(invitationId)}`);
      setInvitations((current) => current.map((invitation) => (
        invitation.id === invitationId
          ? { ...invitation, status: 'REVOKED', revokedAt: new Date().toISOString() }
          : invitation
      )));
      toast.success('Invitation revoked.');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to revoke this invitation.');
      await loadTeam(false);
    } finally {
      setRevokingId(null);
    }
  };

  if (isLoading) return <LoadingState />;

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="page-title">Staff Management</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage staff access for {business?.name || 'your shop'}.
          </p>
        </div>
        <Button onClick={() => setIsInviteOpen(true)} icon={<UserPlus className="h-4 w-4" />}>
          Invite New Staff
        </Button>
      </div>

      {business && (
        <Card padding="md">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-bg text-brand">
              <Store className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-ink">{business.name}</p>
              <p className="mt-0.5 break-all text-xs text-ink-muted">Shop ID: {business.id}</p>
            </div>
          </div>
        </Card>
      )}

      {generatedInvitation && (
        <Card padding="md" className="border-brand">
          <div className="mb-3">
            <h2 className="font-semibold text-ink">Staff invitation ready</h2>
            <p className="mt-1 text-sm text-ink-muted">
              This code is shown only once. It is for {generatedInvitation.businessName} and expires {new Date(generatedInvitation.expiresAt).toLocaleString()}.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="generated-staff-code" className="sr-only">Generated invitation code</label>
            <input id="generated-staff-code" readOnly value={generatedInvitation.code} className="form-input min-w-0 font-mono text-sm" />
            <Button type="button" variant="secondary" onClick={copyCode} icon={<Copy className="h-4 w-4" />}>Copy</Button>
            <Button type="button" variant="secondary" onClick={shareCode} icon={<Share2 className="h-4 w-4" />}>Share</Button>
          </div>
          {(generatedInvitation.inviteeEmail || generatedInvitation.inviteePhone) && (
            <p className="mt-2 text-xs text-ink-muted">
              This invitation is restricted to the supplied email address or mobile number during registration.
            </p>
          )}
        </Card>
      )}

      <section aria-labelledby="team-members-heading" className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-brand" />
          <h2 id="team-members-heading" className="section-title mb-0">Current Staff</h2>
          <span className="rounded-full bg-bg px-2 py-0.5 text-xs font-medium text-ink-muted">{staff.length}</span>
        </div>
        {staff.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {staff.map((member) => (
              <Card key={member.id} padding="md">
                <p className="font-semibold text-ink">{member.name}</p>
                <div className="mt-2 space-y-1 text-sm text-ink-muted">
                  {member.email && <p className="flex items-center gap-2 break-all"><Mail className="h-4 w-4 flex-shrink-0" />{member.email}</p>}
                  {member.phone && <p className="flex items-center gap-2"><Phone className="h-4 w-4 flex-shrink-0" />{member.phone}</p>}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card padding="md">
            <p className="text-sm text-ink-muted">No staff accounts are linked to this shop yet.</p>
          </Card>
        )}
      </section>

      <section aria-labelledby="staff-invitations-heading" className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 id="staff-invitations-heading" className="section-title mb-0">Staff Invitations</h2>
          <span className="rounded-full bg-bg px-2 py-0.5 text-xs font-medium text-ink-muted">{invitations.length}</span>
        </div>
        {invitations.length ? invitations.map((invitation) => {
          const status = statusDetails[invitation.status];
          return (
            <Card key={invitation.id} padding="md">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-ink">{invitation.inviteeName || 'Staff invitation'}</p>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${status.className}`}>
                      {status.icon}{status.label}
                    </span>
                  </div>
                  {(invitation.inviteeEmail || invitation.inviteePhone) && (
                    <p className="mt-1 break-all text-sm text-ink-muted">
                      {[invitation.inviteeEmail, invitation.inviteePhone].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-ink-subtle">
                    Created {new Date(invitation.createdAt).toLocaleString()} · Expires {new Date(invitation.expiresAt).toLocaleString()}
                  </p>
                </div>
                {invitation.status === 'PENDING' && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    loading={revokingId === invitation.id}
                    onClick={() => revokeInvitation(invitation.id)}
                    icon={<Ban className="h-4 w-4" />}
                  >
                    Revoke
                  </Button>
                )}
              </div>
            </Card>
          );
        }) : (
          <Card padding="md">
            <p className="text-sm text-ink-muted">No staff invitations have been created for this shop.</p>
          </Card>
        )}
      </section>

      <Modal
        isOpen={isInviteOpen}
        onClose={() => { if (!isCreating) setIsInviteOpen(false); }}
        title="Invite New Staff"
        size="sm"
        footer={
          <>
            <Button type="button" variant="secondary" disabled={isCreating} onClick={() => setIsInviteOpen(false)}>Cancel</Button>
            <Button type="submit" form="staff-invitation-form" loading={isCreating}>Generate Code</Button>
          </>
        }
      >
        <form id="staff-invitation-form" onSubmit={createInvitation} className="space-y-4">
          <p className="text-sm text-ink-muted">
            Generate a one-time code for {business?.name || 'your shop'}. It expires after seven days.
          </p>
          <div>
            <label htmlFor="invitee-name" className="form-label">Staff member name</label>
            <input id="invitee-name" autoComplete="name" className="form-input" value={invitee.name} onChange={(event) => setInvitee((current) => ({ ...current, name: event.target.value }))} required minLength={2} maxLength={120} />
          </div>
          <div>
            <label htmlFor="invitee-email" className="form-label">Email address <span className="font-normal text-ink-muted">(optional)</span></label>
            <input id="invitee-email" type="email" autoComplete="email" className="form-input" value={invitee.email} onChange={(event) => setInvitee((current) => ({ ...current, email: event.target.value }))} />
          </div>
          <div>
            <label htmlFor="invitee-phone" className="form-label">Mobile number <span className="font-normal text-ink-muted">(optional)</span></label>
            <input id="invitee-phone" type="tel" autoComplete="tel" className="form-input" value={invitee.phone} onChange={(event) => setInvitee((current) => ({ ...current, phone: event.target.value }))} />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StaffManagementPage;
