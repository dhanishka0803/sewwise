import React from 'react';
import Modal from './Modal';
import Button from './Button';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'default';
  loading?: boolean;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen, onClose, onConfirm, title, message,
  confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  variant = 'danger', loading = false,
}) => {
  const iconColour = variant === 'danger' ? 'var(--risk)' : variant === 'warning' ? 'var(--warn)' : 'var(--brand)';
  const iconBg = 'var(--bg)';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>{cancelLabel}</Button>
          <Button variant={variant === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center text-center gap-3 py-2">
        <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ backgroundColor: iconBg }}>
          <AlertTriangle className="w-5 h-5" style={{ color: iconColour }} />
        </div>
        <div>
          <h3 className="text-base font-semibold" style={{ color: 'var(--ink)' }}>{title}</h3>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>{message}</p>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
