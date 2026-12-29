import { useEffect, useState } from 'react';
import { Card, PageHeader } from '../../../../components/common';
import { candidatePortalService } from '../../../../services/candidatePortalService';
import { useCandidateAuth } from '../auth/CandidateAuthContext';
import { PortalStatus } from '../components/PortalStatus';

export function InterviewsPage() {
  const { candidate } = useCandidateAuth();
  const [interviews, setInterviews] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [interviewData, jobData] = await Promise.all([
        candidatePortalService.getInterviews(candidate.id),
        candidatePortalService.getJobs(),
      ]);
      setInterviews(interviewData);
      setJobs(jobData);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [candidate.id]);
  const jobTitle = (jobId) => jobs.find((job) => job.id === jobId)?.title || 'Job';
  const upcoming = interviews.filter((item) => item.status === 'Upcoming');
  const previous = interviews.filter((item) => item.status !== 'Upcoming');

  const InterviewList = ({ items }) => items.length ? (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((interview) => (
        <Card key={interview.id} title={`${jobTitle(interview.jobId)} · ${interview.round}`} subtitle={`${interview.date} at ${interview.time}`}>
          <dl className="space-y-2 text-sm">
            <div><dt className="text-xs text-slate-500">Mode</dt><dd>{interview.mode}</dd></div>
            <div><dt className="text-xs text-slate-500">Venue / link</dt><dd className="break-all">{interview.venueOrLink}</dd></div>
            <div><dt className="text-xs text-slate-500">Instructions</dt><dd>{interview.instructions}</dd></div>
          </dl>
        </Card>
      ))}
    </div>
  ) : <p className="text-sm text-slate-500">No interviews in this section.</p>;

  return (
    <div>
      <PageHeader title="Interviews" description="Upcoming and previous recruitment conversations." />
      <PortalStatus loading={loading} error={error} retry={load} isEmpty={!loading && !error && interviews.length === 0} emptyTitle="No interviews" emptyMessage="Your scheduled interviews will appear here." />
      {!loading && !error && interviews.length > 0 && (
        <div className="space-y-7">
          <section><h2 className="mb-3 text-base font-semibold">Upcoming</h2><InterviewList items={upcoming} /></section>
          <section><h2 className="mb-3 text-base font-semibold">Previous</h2><InterviewList items={previous} /></section>
        </div>
      )}
    </div>
  );
}
