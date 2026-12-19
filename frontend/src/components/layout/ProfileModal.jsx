import { useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import useMutation from '../../hooks/useMutation';
import { authApi } from '../../services/api';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import Badge from '../common/Badge';

export default function ProfileModal({ open, onClose }) {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  useEffect(() => {
    if (open && user) {
      setFullName(user.full_name || '');
      setPhone(user.phone || '');
    }
  }, [open, user]);

  const updateMut = useMutation(
    async () => {
      await authApi.updateMe({ full_name: fullName, phone });
      await refreshUser();
    },
    {
      successMessage: 'Profile updated',
      onSuccess: () => onClose?.(),
    }
  );

  return (
    <Modal open={open} onClose={onClose} title="My Account" size="sm">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateMut.mutate();
        }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between rounded-md border-2 border-ink bg-muted p-3">
          <div>
            <p className="text-xs font-bold text-ink/60 uppercase">Email</p>
            <p className="text-sm font-mono font-bold">{user?.email}</p>
          </div>
          <Badge color={user?.role === 'admin' ? 'primary' : user?.role === 'instructor' ? 'lilac' : 'accent'}>
            {user?.role}
          </Badge>
        </div>

        <Input
          label="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <Input
          label="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={updateMut.loading}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
