import { Badge, EmptyState, ErrorMessage, LoadingState } from '../../../../components/common';

export function PortalStatus({ loading, error, retry, emptyTitle, emptyMessage, isEmpty = false }) {
  if (loading) return <LoadingState message="Loading candidate portal data..." />;
  if (error) return <ErrorMessage title="Unable to load" message={error} onRetry={retry} />;
  if (isEmpty) return <EmptyState title={emptyTitle} description={emptyMessage} />;
  return null;
}

export function ApplicationStatusBadge({ status }) {
  const tones = {
    Applied: 'sky',
    'Under Review': 'amber',
    Shortlisted: 'indigo',
    'Interview Scheduled': 'indigo',
    'Interview Completed': 'sky',
    Selected: 'emerald',
    Rejected: 'rose',
    Withdrawn: 'neutral',
  };
  return <Badge tone={tones[status] || 'neutral'}>{status}</Badge>;
}
