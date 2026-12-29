import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, PageHeader } from '../../../../components/common';
import { candidatePortalService } from '../../../../services/candidatePortalService';
import { PortalStatus } from '../components/PortalStatus';

export function JobDetailPage() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJob = async () => {
    setLoading(true);
    setError('');
    try {
      setJob(await candidatePortalService.getJob(id));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadJob(); }, [id]);

  return (
    <div>
      <PortalStatus loading={loading} error={error} retry={loadJob} />
      {job && (
        <>
          <PageHeader title={job.title} description={`${job.department} · ${job.location}`} breadcrumbs={[{ label: 'Jobs', to: '/candidate' }, { label: job.title }]} actions={<Link to={`/candidate/jobs/${job.id}/apply`}><Button>Apply</Button></Link>} />
          <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
            <div className="space-y-6">
              <section><h2 className="text-base font-semibold">Job description</h2><p className="mt-2 text-sm leading-6 text-slate-600">{job.description}</p></section>
              <section><h2 className="text-base font-semibold">Qualifications</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">{job.qualifications.map((item) => <li key={item}>{item}</li>)}</ul></section>
            </div>
            <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5 text-sm">
              <dl className="space-y-4">
                <div><dt className="text-xs text-slate-500">Experience</dt><dd className="mt-1 font-medium">{job.experience}</dd></div>
                <div><dt className="text-xs text-slate-500">Employment type</dt><dd className="mt-1 font-medium">{job.employmentType}</dd></div>
                <div><dt className="text-xs text-slate-500">Salary range</dt><dd className="mt-1 font-medium">{job.salaryRange}</dd></div>
                <div><dt className="text-xs text-slate-500">Application deadline</dt><dd className="mt-1 font-medium">{job.deadline}</dd></div>
              </dl>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
