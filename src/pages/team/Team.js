import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { KeyRound, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage } from 'api/axios';
import { useAuth } from 'context/AuthContext';
import { useApi } from 'hooks/useApi';
import Modal, { ConfirmModal } from 'components/common/Modal';
import { LoadError, TableSkeleton } from 'components/common/Status';
import { shortDate } from 'utils/business';

function FormModal({ title, fields, submitLabel, onSubmit, onClose }) {
  const [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    setSaving(true);
    try {
      await onSubmit(values);
      onClose();
    } catch (error) {
      toast.error(errorMessage(error, 'Could not save'));
      setSaving(false);
    }
  };
  return (
    <Modal title={title} onClose={onClose} width={460}>
      <form onSubmit={submit}>
        <div className="form-grid single">{fields}</div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : submitLabel}</button>
        </div>
      </form>
    </Modal>
  );
}

const passwordField = (
  <label key="password">Password<input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} placeholder="At least 8 characters" /></label>
);

function TeamList() {
  const { user } = useAuth();
  const { data, error, reload, setData } = useApi('/admin/users');
  const [adding, setAdding] = useState(false);
  const [resetting, setResetting] = useState(null);
  const [disabling, setDisabling] = useState(null);
  const [busy, setBusy] = useState(false);

  const setActive = async (member, active) => {
    setBusy(true);
    try {
      const { data: saved } = await api.patch(`/admin/users/${member.id}/active`, null, { params: { value: active } });
      setData(list => list.map(m => (m.id === saved.id ? saved : m)));
      toast.success(active ? 'Account turned on' : 'Account turned off');
      setDisabling(null);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not update the account'));
    }
    setBusy(false);
  };

  return (
    <div className="fade-in">
      <div className="page-top">
        <div className="page-header"><h1>Team</h1><p>Give each person their own login</p></div>
        <button className="btn btn-primary" onClick={() => setAdding(true)}><UserPlus size={17} /> Add member</button>
      </div>
      {error && !data ? <LoadError onRetry={reload} /> : (
        <div className="card flush"><div className="table-container">
          <table className="stack-table">
            <thead><tr><th>Member</th><th>Role</th><th>Status</th><th>Added</th><th className="align-right">Actions</th></tr></thead>
            <tbody>
              {!data ? <TableSkeleton rows={3} cols={5} /> : data.map(m => (
                <tr key={m.id}>
                  <td><div className="with-thumb"><span className="avatar">{m.username[0].toUpperCase()}</span><div><b>{m.username}</b><small className="muted block">{m.email}</small></div></div></td>
                  <td data-label="Role"><span className={`badge ${m.role === 'ADMIN' ? 'badge-info' : 'badge-cyan'}`}>{m.role === 'ADMIN' ? 'Admin' : 'Staff'}</span></td>
                  <td data-label="Status"><span className={`badge ${m.active ? 'badge-success' : 'badge-danger'}`}>{m.active ? 'Active' : 'Off'}</span></td>
                  <td data-label="Added" className="nowrap">{m.createdAt ? shortDate(m.createdAt) : ''}</td>
                  <td className="align-right">
                    {m.username !== 'admin' && m.username !== user.username && (
                      <div className="row-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => setResetting(m)}><KeyRound size={14} /> Password</button>
                        <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => (m.active ? setDisabling(m) : setActive(m, true))}>{m.active ? 'Turn off' : 'Turn on'}</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {adding && <FormModal title="Add member" submitLabel="Create account" onClose={() => setAdding(false)}
        onSubmit={async (values) => {
          const { data: saved } = await api.post('/admin/users', values);
          setData(list => [...(list || []), saved]);
          toast.success(`${saved.username} can sign in now`);
        }}
        fields={[
          <label key="username">Username<input data-autofocus name="username" autoComplete="off" autoCapitalize="none" required pattern="[A-Za-z0-9._\-]{3,50}" title="3 to 50 letters, numbers, dots, dashes or underscores" /></label>,
          <label key="email">Email<input name="email" type="email" autoComplete="off" required /></label>,
          passwordField,
          <label key="role">Role<select name="role" defaultValue="STAFF"><option value="STAFF">Staff: sales and stock</option><option value="ADMIN">Admin: everything, including deleting</option></select></label>
        ]} />}
      {resetting && <FormModal title={`New password for ${resetting.username}`} submitLabel="Save password" onClose={() => setResetting(null)}
        onSubmit={async (values) => {
          await api.patch(`/admin/users/${resetting.id}/password`, values);
          toast.success('Password changed');
        }} fields={[passwordField]} />}
      {disabling && <ConfirmModal title={`Turn off ${disabling.username}?`} confirmLabel="Turn off" busy={busy}
        message="They will be signed out and cannot sign in until you turn the account on again."
        onConfirm={() => setActive(disabling, false)} onClose={() => setDisabling(null)} />}
    </div>
  );
}

export default function Team() {
  const { isAdmin } = useAuth();
  return isAdmin ? <TeamList /> : <Navigate to="/dashboard" replace />;
}
