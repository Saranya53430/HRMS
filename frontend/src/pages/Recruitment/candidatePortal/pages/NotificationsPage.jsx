import { useEffect, useState } from 'react';
import { Button, PageHeader } from '../../../../components/common';
import { candidatePortalService } from '../../../../services/candidatePortalService';
import { useCandidateAuth } from '../auth/CandidateAuthContext';
import { PortalStatus } from '../components/PortalStatus';

export function NotificationsPage() {
  const { candidate } = useCandidateAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setNotifications(await candidatePortalService.getNotifications(candidate.id));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [candidate.id]);

  const markRead = async (id) => {
    await candidatePortalService.markNotificationRead(id, candidate.id);
    setNotifications((current) => current.map((item) => item.id === id ? { ...item, read: true } : item));
  };

  const markAll = async () => {
    await candidatePortalService.markAllNotificationsRead(candidate.id);
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  };

  return (
    <div>
      <PageHeader title="Notifications" description="Recruitment updates for your candidate account." actions={<Button variant="secondary" size="sm" onClick={markAll} disabled={loading || notifications.every((item) => item.read)}>Mark all read</Button>} />
      <PortalStatus loading={loading} error={error} retry={load} isEmpty={!loading && !error && notifications.length === 0} emptyTitle="No notifications" emptyMessage="Recruitment updates will appear here." />
      {!loading && !error && notifications.length > 0 && (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div key={notification.id} className={`rounded-xl border p-4 ${notification.read ? 'border-slate-200 bg-white' : 'border-indigo-200 bg-indigo-50/40'}`}>
              <div className="flex items-start justify-between gap-3">
                <div><h2 className="text-sm font-semibold">{notification.title}</h2><p className="mt-1 text-sm text-slate-600">{notification.message}</p><p className="mt-2 text-xs text-slate-500">{notification.date}</p></div>
                {!notification.read && <Button variant="ghost" size="sm" onClick={() => markRead(notification.id)}>Mark read</Button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
