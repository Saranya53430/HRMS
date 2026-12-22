import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Input, PageHeader } from '../../../../components/common';
import { candidatePortalService } from '../../../../services/candidatePortalService';
import { useCandidateAuth } from '../auth/CandidateAuthContext';

export function ApplicationFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { candidate } = useCandidateAuth();
  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [resume, setResume] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      candidatePortalService.getJob(id),
      candidatePortalService.getApplications(candidate.id),
    ]).then(([jobData, applications]) => {
      setJob(jobData);
      if (applications.some((application) => application.jobId === id)) {
        setError('You have already applied for this vacancy.');
      }
    }).catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, [id, candidate.id]);

  const handleResume = (event) => {
    const file = event.target.files?.[0] || null;
    setError('');
    if (file && file.type !== 'application/pdf') {
      setResume(null);
      setError('Resume must be a PDF file.');
      return;
    }
    setResume(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!resume) {
      setError('A PDF resume is required.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const application = await candidatePortalService.submitApplication({
        jobId: id,
        resumeFileName: resume.name,
        coverLetter,
      }, candidate.id);
      navigate(`/candidate/applications/${application.id}`, { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-sm text-slate-500">Loading application...</p>;

  return (
    <div>
      {job && (
        <>
          <PageHeader title={`Apply for ${job.title}`} description={job.location} />
          <form onSubmit={handleSubmit} className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-6">
            {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="application-name" label="Full name" value={candidate.fullName} readOnly />
              <Input id="application-email" label="Email" type="email" value={candidate.email} readOnly />
              <Input id="application-phone" label="Phone" value={candidate.phone} readOnly />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="application-resume" className="block text-sm font-medium text-slate-700">Resume (PDF, required)</label>
              <input id="application-resume" name="resume" type="file" accept=".pdf,application/pdf" required onChange={handleResume} className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700" />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="application-cover-letter" className="block text-sm font-medium text-slate-700">Cover letter (optional)</label>
              <textarea id="application-cover-letter" value={coverLetter} onChange={(event) => setCoverLetter(event.target.value)} rows={5} className="block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm" />
            </div>
            <Button type="submit" disabled={submitting || error.startsWith('You have already')}>{submitting ? 'Submitting...' : 'Submit application'}</Button>
          </form>
        </>
      )}
    </div>
  );
}
