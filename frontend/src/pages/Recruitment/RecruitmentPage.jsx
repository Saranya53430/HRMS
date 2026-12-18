import { ModuleStarterPage } from '../../components/common';

const RECRUITMENT_SECTIONS = [
  {
    title: 'Job Vacancies',
    description: 'Create and manage open job postings with department, role, and status details.',
  },
  {
    title: 'Candidates',
    description: 'Candidate directory tracking applicant profiles, contact details, and applied roles.',
  },
  {
    title: 'Resume Management',
    description: 'Store, preview, and organize candidate resumes and screening notes.',
  },
  {
    title: 'Interview Scheduling',
    description: 'Schedule interview rounds, assign interviewers, and track interview outcomes.',
  },
  {
    title: 'Application Status',
    description: 'Pipeline tracking across screening, interview, offer, and hiring stages.',
  },
];

/**
 * Starter page for the Recruitment Management module.
 * Assigned developer: Shyam
 */
export function RecruitmentPage() {
  return (
    <ModuleStarterPage
      title="Recruitment Management"
      description="Coordinate job openings, candidate applications, resumes, and interview pipelines."
      developer="Shyam"
      branchName="feature/recruitment-management"
      sections={RECRUITMENT_SECTIONS}
    />
  );
}
