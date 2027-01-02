import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, PageHeader } from '../../../../components/common';
import { candidatePortalService } from '../../../../services/candidatePortalService';
import { useCandidateAuth } from '../auth/CandidateAuthContext';
import { ApplicationStatusBadge, PortalStatus } from '../components/PortalStatus';

export function CandidateDashboardPage() {
  const { candidate } = useCandidateAuth();
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [applicationData, interviewData, jobData] = await Promise.all([
        candidatePortalService.getApplications(candidate.id),
        candidatePortalService.getInterviews(candidate.id),
        candidatePortalService.getJobs(),
      ]);
      setApplications(applicationData);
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

  return (
    <div>
      <PageHeader title={`Welcome, ${candidate.fullName}`} description="Recruitment activity for your candidate account." />
      <PortalStatus loading={loading} error={error} retry={load} />
      {!loading && !error && (
        <>
          <div className="mb-5 grid gap-4 sm:grid-cols-3">
            {[
              ['Applications', applications.length],
              ['Upcoming interviews', interviews.filter((item) => item.status === 'Upcoming').length],
              ['Selected', applications.filter((item) => item.status === 'Selected').length],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <Card title="Recent applications" subtitle="Your latest vacancy submissions">
              {applications.length ? applications.slice(-3).reverse().map((application) => (
                <Link key={application.id} to={`/candidate/applications/${application.id}`} className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0">
                  <div><p className="text-sm font-medium">{jobTitle(application.jobId)}</p><p className="text-xs text-slate-500">{application.appliedAt}</p></div>
                  <ApplicationStatusBadge status={application.status} />
                </Link>
              )) : <p className="text-sm text-slate-500">No applications yet.</p>}
            </Card>
            <Card title="Upcoming interviews" subtitle="Scheduled recruitment conversations">
              {interviews.filter((item) => item.status === 'Upcoming').length ? interviews.filter((item) => item.status === 'Upcoming').map((interview) => (
                <div key={interview.id} className="border-b border-slate-100 py-3 last:border-0">
                  <p className="text-sm font-medium">{jobTitle(interview.jobId)} · {interview.round}</p>
                  <p className="mt-1 text-xs text-slate-500">{interview.date} at {interview.time}</p>
                </div>
              )) : <p className="text-sm text-slate-500">No upcoming interviews.</p>}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
