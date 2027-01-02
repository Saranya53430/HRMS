import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card, PageHeader } from '../../../../components/common';
import { candidatePortalService } from '../../../../services/candidatePortalService';
import { useCandidateAuth } from '../auth/CandidateAuthContext';
import { ApplicationStatusBadge, PortalStatus } from '../components/PortalStatus';

export function ApplicationsPage() {
  const { candidate } = useCandidateAuth();
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [applicationData, jobData] = await Promise.all([
        candidatePortalService.getApplications(candidate.id),
        candidatePortalService.getJobs(),
      ]);
      setApplications(applicationData);
      setJobs(jobData);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [candidate.id]);

  const jobTitle = (jobId) => jobs.find((job) => job.id === jobId)?.title || 'Job';
  const filtered = useMemo(() => applications.filter((application) => {
    const matchesSearch = jobTitle(application.jobId).toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (!status || application.status === status);
  }), [applications, jobs, search, status]);

  const statuses = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Interview Completed', 'Selected', 'Rejected', 'Withdrawn'];

  return (
    <div>
      <PageHeader title="My Applications" description="Track the recruitment applications submitted by your account." />
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <input aria-label="Search applications" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by job" className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm" />
        <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm">
          <option value="">All statuses</option>
          {statuses.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <PortalStatus loading={loading} error={error} retry={load} isEmpty={!loading && !error && filtered.length === 0} emptyTitle="No applications found" emptyMessage="Applications matching this search and status filter will appear here." />
      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map((application) => (
            <Link key={application.id} to={`/candidate/applications/${application.id}`} className="block">
              <Card title={jobTitle(application.jobId)} subtitle={`Applied ${application.appliedAt}`} action={<ApplicationStatusBadge status={application.status} />}>
                <p className="text-sm text-slate-600">Resume: {application.resumeFileName}</p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function ApplicationDetailPage() {
  const { id } = useParams();
  const { candidate } = useCandidateAuth();
  const [application, setApplication] = useState(null);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await candidatePortalService.getApplication(id, candidate.id);
      setApplication(data);
      setJob(await candidatePortalService.getJob(data.jobId));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id, candidate.id]);

  const timeline = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Interview Completed', 'Selected'];
  const rejectedOrWithdrawn = application?.status === 'Rejected' || application?.status === 'Withdrawn';

  return (
    <div>
      <PortalStatus loading={loading} error={error} retry={load} />
      {application && job && (
        <>
          <PageHeader title={job.title} description={`Application submitted ${application.appliedAt}`} breadcrumbs={[{ label: 'Applications', to: '/candidate/applications' }, { label: job.title }]} badge={<ApplicationStatusBadge status={application.status} />} />
          <div className="grid gap-5 lg:grid-cols-2">
            <Card title="Status timeline">
              {rejectedOrWithdrawn ? (
                <p className="text-sm text-slate-600">Current status: {application.status}</p>
              ) : (
                <ol className="space-y-3">
                  {timeline.map((item) => (
                    <li key={item} className={`text-sm ${item === application.status ? 'font-semibold text-indigo-700' : 'text-slate-500'}`}>{item}</li>
                  ))}
                </ol>
              )}
            </Card>
            <Card title="Application">
              <dl className="space-y-3 text-sm">
                <div><dt className="text-slate-500">Resume</dt><dd className="font-medium">{application.resumeFileName}</dd></div>
                <div><dt className="text-slate-500">Cover letter</dt><dd className="mt-1 text-slate-700">{application.coverLetter || 'Not provided'}</dd></div>
              </dl>
            </Card>
          </div>
          {application.status === 'Selected' && (
            <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold">Offer letter</h2>
              <p className="mt-2 text-sm text-slate-600">Offer for {job.title} · {job.salaryRange}. The response to this offer is recorded by HR.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
