export const mockJobs = [
  {
    id: 'job-1',
    title: 'Frontend Developer',
    department: 'Engineering',
    location: 'Bengaluru',
    employmentType: 'Full-time',
    salaryRange: '₹8–12 LPA',
    deadline: '2027-01-15',
    description: 'Build accessible, responsive web experiences and collaborate with product and backend teams.',
    qualifications: ['Bachelor’s degree in Computer Science or related field', 'Working knowledge of React and modern JavaScript'],
    experience: '2–4 years',
  },
  {
    id: 'job-2',
    title: 'HR Executive',
    department: 'Human Resources',
    location: 'Chennai',
    employmentType: 'Full-time',
    salaryRange: '₹4–6 LPA',
    deadline: '2027-01-20',
    description: 'Support recruitment operations, employee records, and HR coordination activities.',
    qualifications: ['Bachelor’s degree in Human Resources or related field', 'Good written and verbal communication'],
    experience: '1–3 years',
  },
  {
    id: 'job-3',
    title: 'Quality Analyst',
    department: 'Quality',
    location: 'Remote',
    employmentType: 'Contract',
    salaryRange: '₹5–8 LPA',
    deadline: '2027-02-01',
    description: 'Plan and execute manual test activities for web applications and document defects clearly.',
    qualifications: ['Degree in Computer Science or equivalent practical experience', 'Familiarity with test case and defect management'],
    experience: '2–5 years',
  },
];

export const mockCandidate = {
  id: 'candidate-1',
  fullName: 'Aarav Kumar',
  email: 'aarav.kumar@example.com',
  phone: '+91 98765 43210',
};

export const mockApplications = [
  {
    id: 'application-1',
    candidateId: 'candidate-1',
    jobId: 'job-2',
    status: 'Under Review',
    appliedAt: '2026-12-18',
    resumeFileName: 'Aarav_Kumar_Resume.pdf',
    coverLetter: '',
  },
];

export const mockInterviews = [
  {
    id: 'interview-1',
    candidateId: 'candidate-1',
    applicationId: 'application-1',
    jobId: 'job-2',
    round: 'HR Discussion',
    date: '2026-12-28',
    time: '11:00',
    mode: 'Video',
    venueOrLink: 'https://meet.example.local/hr-discussion',
    instructions: 'Join five minutes before the scheduled time and keep a valid photo ID available.',
    status: 'Upcoming',
  },
];

export const mockNotifications = [
  {
    id: 'notification-1',
    candidateId: 'candidate-1',
    title: 'Application moved to review',
    message: 'Your application for HR Executive is currently under review.',
    date: '2026-12-19',
    read: false,
  },
];
