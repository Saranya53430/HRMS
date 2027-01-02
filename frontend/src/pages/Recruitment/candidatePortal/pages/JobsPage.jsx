import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Input, PageHeader } from '../../../../components/common';
import { candidatePortalService } from '../../../../services/candidatePortalService';
import { PortalStatus } from '../components/PortalStatus';

export function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('');

  const loadJobs = async () => {
    setLoading(true);
    setError('');
    try {
      setJobs(await candidatePortalService.getJobs());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadJobs(); }, []);

  const filteredJobs = useMemo(() => jobs.filter((job) => {
    const matchesSearch = `${job.title} ${job.department}`.toLowerCase().includes(search.toLowerCase());
    const matchesLocation = !location || job.location === location;
    const matchesType = !employmentType || job.employmentType === employmentType;
    return matchesSearch && matchesLocation && matchesType;
  }), [jobs, search, location, employmentType]);

  const locations = [...new Set(jobs.map((job) => job.location))];
  const employmentTypes = [...new Set(jobs.map((job) => job.employmentType))];

  return (
    <div>
      <PageHeader title="Available Jobs" description="Browse current vacancies and review role requirements." />
      <div className="mb-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_180px_180px]">
        <Input id="job-search" name="search" icon={Search} label="Search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Job title or department" />
        <div className="space-y-1.5">
          <label htmlFor="job-location" className="block text-sm font-medium text-slate-700">Location</label>
          <select id="job-location" value={location} onChange={(event) => setLocation(event.target.value)} className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm">
            <option value="">All locations</option>
            {locations.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="employment-type" className="block text-sm font-medium text-slate-700">Employment type</label>
          <select id="employment-type" value={employmentType} onChange={(event) => setEmploymentType(event.target.value)} className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm">
            <option value="">All types</option>
            {employmentTypes.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
      </div>
      <PortalStatus loading={loading} error={error} retry={loadJobs} isEmpty={!loading && !error && filteredJobs.length === 0} emptyTitle="No jobs found" emptyMessage="Try changing your search or filters." />
      {!loading && !error && filteredJobs.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredJobs.map((job) => (
            <Card key={job.id} title={job.title} subtitle={`${job.department} · ${job.location}`} action={<Link to={`/candidate/jobs/${job.id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-700">View job</Link>}>
              <p className="text-sm text-slate-600">{job.description}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
                <span>{job.employmentType}</span><span>·</span><span>{job.salaryRange}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
