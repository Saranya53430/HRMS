import { useEffect, useState } from 'react';
import { Button, Input, PageHeader } from '../../../../components/common';
import { candidatePortalService } from '../../../../services/candidatePortalService';
import { useCandidateAuth } from '../auth/CandidateAuthContext';

export function CandidateProfilePage() {
  const { candidate, updateCandidate } = useCandidateAuth();
  const [details, setDetails] = useState({ fullName: '', email: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    candidatePortalService.getCandidate().then((profile) => {
      setDetails({ fullName: profile.fullName, email: profile.email, phone: profile.phone });
      setLoading(false);
    }).catch((loadError) => { setError(loadError.message); setLoading(false); });
  }, []);

  const setField = (field) => (event) => setDetails((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await updateCandidate(details);
      setMessage('Profile updated.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-slate-500">Loading profile...</p>;

  return (
    <div>
      <PageHeader title="Profile" description="View and edit your basic personal details." />
      <form onSubmit={handleSubmit} className="max-w-xl space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
        {message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
        <Input id="profile-name" name="fullName" label="Full name" value={details.fullName} onChange={setField('fullName')} required />
        <Input id="profile-email" name="email" label="Email" type="email" value={details.email} onChange={setField('email')} required />
        <Input id="profile-phone" name="phone" label="Phone" type="tel" value={details.phone} onChange={setField('phone')} required />
        <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</Button>
        <p className="sr-only">Signed-in candidate ID: {candidate.id}</p>
      </form>
    </div>
  );
}
