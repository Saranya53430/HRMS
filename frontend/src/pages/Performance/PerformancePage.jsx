import { ModuleStarterPage } from '../../components/common';

const PERFORMANCE_SECTIONS = [
  {
    title: 'Task Management',
    description: 'Assign and monitor employee tasks, priorities, and completion deadlines.',
  },
  {
    title: 'Project Progress',
    description: 'Track milestone completion and workload progress across active team projects.',
  },
  {
    title: 'Performance Reviews',
    description: 'Structured periodic appraisal cycles with self-assessment and review ratings.',
  },
  {
    title: 'Manager Feedback',
    description: 'Capture qualitative feedback, strengths, and development notes from managers.',
  },
  {
    title: 'Performance Reports',
    description: 'Summarize individual and department performance trends for HR reviews.',
  },
];

/**
 * Starter page for the Performance Management module.
 * Assigned developer: Suhail C
 */
export function PerformancePage() {
  return (
    <ModuleStarterPage
      title="Performance Management"
      description="Monitor employee tasks, project progress, appraisals, and manager feedback."
      developer="Suhail C"
      branchName="feature/performance-management"
      sections={PERFORMANCE_SECTIONS}
    />
  );
}
