import { apiRequest } from './apiClient';

export const USE_MOCK = true;

const queryString = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
};

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = (value) => JSON.parse(JSON.stringify(value));
const nextId = (prefix) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
const mockResponse = (data) => ({ data: clone(data) });

const mockDepartments = [
  { id: 'dept-eng', name: 'Engineering' },
  { id: 'dept-hr', name: 'Human Resources' },
  { id: 'dept-sales', name: 'Sales' },
  { id: 'dept-fin', name: 'Finance' },
];
const mockDesignations = [
  { id: 'des-swe', title: 'Software Engineer' },
  { id: 'des-lead', title: 'Engineering Lead' },
  { id: 'des-hrbp', title: 'HR Business Partner' },
  { id: 'des-sse', title: 'Senior Sales Executive' },
];
const mockManagers = [
  { id: 'mgr-1', full_name: 'Priya Nair', email: 'priya.nair@hrms.local' },
  { id: 'mgr-2', full_name: 'Rahul Menon', email: 'rahul.menon@hrms.local' },
  { id: 'mgr-3', full_name: 'Anita Sharma', email: 'anita.sharma@hrms.local' },
];
const mockInterviewers = [
  { id: 'int-1', full_name: 'Karthik Rao', email: 'karthik.rao@hrms.local' },
  { id: 'int-2', full_name: 'Meera Iyer', email: 'meera.iyer@hrms.local' },
  { id: 'int-3', full_name: 'Vikram Singh', email: 'vikram.singh@hrms.local' },
];

let mockVacancies = [
  {
    id: 'vac-001', job_title: 'Frontend Engineer', department_id: 'dept-eng',
    department_name: 'Engineering', designation_id: 'des-swe', designation_title: 'Software Engineer',
    job_description: 'Build accessible, performant HR workflows with React and modern frontend tooling.',
    qualifications: '3+ years React, JavaScript, Tailwind CSS, REST APIs',
    experience_required: '3-5 years', employment_type: 'Full-time', openings: 2,
    location: 'Bengaluru', salary_min: 800000, salary_max: 1200000,
    application_deadline: '2027-02-15', status: 'Active',
    auto_shortlist_keywords: ['React', 'JavaScript', 'Tailwind', 'REST'],
    created_by: 'current-user', posted_at: '2026-12-10T09:00:00Z', interview_count: 2,
  },
  {
    id: 'vac-002', job_title: 'Engineering Lead', department_id: 'dept-eng',
    department_name: 'Engineering', designation_id: 'des-lead', designation_title: 'Engineering Lead',
    job_description: 'Lead a product engineering team and improve delivery quality.',
    qualifications: '8+ years software engineering, team leadership, system design',
    experience_required: '8+ years', employment_type: 'Full-time', openings: 1,
    location: 'Hybrid - Bengaluru', salary_min: 2200000, salary_max: 3000000,
    application_deadline: '2027-02-28', status: 'Active',
    auto_shortlist_keywords: ['Leadership', 'System Design', 'React', 'Node.js'],
    created_by: 'mgr-1', posted_at: '2026-12-14T10:30:00Z', interview_count: 1,
  },
  {
    id: 'vac-003', job_title: 'HR Business Partner', department_id: 'dept-hr',
    department_name: 'Human Resources', designation_id: 'des-hrbp', designation_title: 'HR Business Partner',
    job_description: 'Partner with leaders on workforce planning, engagement, and employee relations.',
    qualifications: 'HRBP experience, employee relations, performance management',
    experience_required: '5-7 years', employment_type: 'Full-time', openings: 1,
    location: 'Chennai', salary_min: 1100000, salary_max: 1500000,
    application_deadline: '2027-01-31', status: 'Active',
    auto_shortlist_keywords: ['HRBP', 'Employee Relations', 'Performance Management'],
    created_by: 'mgr-2', posted_at: '2026-12-18T08:15:00Z', interview_count: 0,
  },
  {
    id: 'vac-004', job_title: 'Senior Sales Executive', department_id: 'dept-sales',
    department_name: 'Sales', designation_id: 'des-sse', designation_title: 'Senior Sales Executive',
    job_description: 'Own enterprise accounts and consistently achieve regional revenue targets.',
    qualifications: 'B2B sales, pipeline management, account expansion',
    experience_required: '4-6 years', employment_type: 'Full-time', openings: 3,
    location: 'Mumbai', salary_min: 900000, salary_max: 1400000,
    application_deadline: '2027-02-10', status: 'Draft',
    auto_shortlist_keywords: ['B2B Sales', 'Pipeline', 'Account Expansion'],
    created_by: 'current-user', posted_at: '2026-12-20T11:45:00Z', interview_count: 0,
  },
];

let mockApplicants = [
  { id: 'app-001', vacancy_id: 'vac-001', full_name: 'Aarav Kapoor', email: 'aarav.kapoor@example.com', phone: '9876543210', resume_url: 'https://example.com/resumes/aarav-kapoor.pdf', keyword_score: 92, matched_keywords: ['React', 'JavaScript', 'Tailwind', 'REST'], stage: 'Auto-Shortlisted', applied_at: '2026-12-22T09:15:00Z' },
  { id: 'app-002', vacancy_id: 'vac-001', full_name: 'Neha Reddy', email: 'neha.reddy@example.com', phone: '9876543211', resume_url: 'https://example.com/resumes/neha-reddy.pdf', keyword_score: 84, matched_keywords: ['React', 'JavaScript', 'REST'], stage: 'Shortlisted', applied_at: '2026-12-23T10:00:00Z' },
  { id: 'app-003', vacancy_id: 'vac-001', full_name: 'Daniel Thomas', email: 'daniel.thomas@example.com', phone: '9876543212', resume_url: 'https://example.com/resumes/daniel-thomas.pdf', keyword_score: 68, matched_keywords: ['JavaScript', 'REST'], stage: 'Under Review', applied_at: '2026-12-24T14:20:00Z' },
  { id: 'app-004', vacancy_id: 'vac-001', full_name: 'Sana Ali', email: 'sana.ali@example.com', phone: '9876543213', resume_url: 'https://example.com/resumes/sana-ali.pdf', keyword_score: 78, matched_keywords: ['React', 'Tailwind'], stage: 'Interview Scheduled', applied_at: '2026-12-25T08:45:00Z' },
  { id: 'app-005', vacancy_id: 'vac-001', full_name: 'Rohan Das', email: 'rohan.das@example.com', phone: '9876543214', resume_url: 'https://example.com/resumes/rohan-das.pdf', keyword_score: 73, matched_keywords: ['React', 'REST'], stage: 'Offer Accepted', offer_id: 'offer-001', applied_at: '2026-12-26T12:10:00Z' },
  { id: 'app-006', vacancy_id: 'vac-002', full_name: 'Ishaan Gupta', email: 'ishaan.gupta@example.com', resume_url: 'https://example.com/resumes/ishaan-gupta.pdf', keyword_score: 95, matched_keywords: ['Leadership', 'System Design', 'Node.js'], stage: 'Auto-Shortlisted', applied_at: '2026-12-21T11:30:00Z' },
  { id: 'app-007', vacancy_id: 'vac-002', full_name: 'Pooja Verma', email: 'pooja.verma@example.com', resume_url: 'https://example.com/resumes/pooja-verma.pdf', keyword_score: 81, matched_keywords: ['Leadership', 'React'], stage: 'Under Review', applied_at: '2026-12-22T15:40:00Z' },
  { id: 'app-008', vacancy_id: 'vac-003', full_name: 'Lavanya Bose', email: 'lavanya.bose@example.com', resume_url: 'https://example.com/resumes/lavanya-bose.pdf', keyword_score: 88, matched_keywords: ['HRBP', 'Employee Relations'], stage: 'Shortlisted', applied_at: '2026-12-24T09:20:00Z' },
  { id: 'app-009', vacancy_id: 'vac-003', full_name: 'Aditya Jain', email: 'aditya.jain@example.com', resume_url: 'https://example.com/resumes/aditya-jain.pdf', keyword_score: 76, matched_keywords: ['Performance Management'], stage: 'Under Review', applied_at: '2026-12-25T16:35:00Z' },
  { id: 'app-010', vacancy_id: 'vac-004', full_name: 'Zara Khan', email: 'zara.khan@example.com', resume_url: 'https://example.com/resumes/zara-khan.pdf', keyword_score: 91, matched_keywords: ['B2B Sales', 'Pipeline', 'Account Expansion'], stage: 'Auto-Shortlisted', applied_at: '2026-12-26T10:10:00Z' },
];

const INTERVIEWS_STORAGE_KEY = 'hrms_recruitment_interviews_v1';

const DEFAULT_MOCK_INTERVIEWS = [
  { id: 'intv-001', vacancy_id: 'vac-001', applicant_id: 'app-004', candidate_name: 'Sana Ali', job_title: 'Frontend Engineer', interview_date: '2026-12-30', interview_time: '10:30', mode: 'Online', interviewer_id: 'int-1', manager_id: 'mgr-1', meeting_link: 'https://meet.example.com/hrms-001', status: 'Scheduled' },
  { id: 'intv-002', vacancy_id: 'vac-001', applicant_id: 'app-002', candidate_name: 'Neha Reddy', job_title: 'Frontend Engineer', interview_date: '2027-01-02', interview_time: '14:00', mode: 'In-Person', interviewer_id: 'int-2', manager_id: 'mgr-1', location: 'Bengaluru Office - Room 4B', status: 'Scheduled' },
  { id: 'intv-003', vacancy_id: 'vac-002', applicant_id: 'app-006', candidate_name: 'Ishaan Gupta', job_title: 'Engineering Lead', interview_date: '2027-01-05', interview_time: '11:00', mode: 'Phone', interviewer_id: 'int-3', manager_id: 'mgr-2', status: 'Scheduled' },
];

const loadMockInterviews = () => {
  try {
    const raw = localStorage.getItem(INTERVIEWS_STORAGE_KEY);
    if (!raw) return clone(DEFAULT_MOCK_INTERVIEWS);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : clone(DEFAULT_MOCK_INTERVIEWS);
  } catch {
    return clone(DEFAULT_MOCK_INTERVIEWS);
  }
};

const persistMockInterviews = () => {
  try {
    localStorage.setItem(INTERVIEWS_STORAGE_KEY, JSON.stringify(mockInterviews));
  } catch {
    // Ignore storage errors in restricted environments
  }
};

let mockInterviews = loadMockInterviews();

let mockOffers = [
  { id: 'offer-001', applicant_id: 'app-005', vacancy_id: 'vac-001', candidate_name: 'Rohan Das', job_title: 'Frontend Engineer', salary: 1050000, joining_date: '2027-02-01', status: 'Accepted', sent_at: '2026-12-27T10:00:00Z' },
  { id: 'offer-002', applicant_id: 'app-008', vacancy_id: 'vac-003', candidate_name: 'Lavanya Bose', job_title: 'HR Business Partner', salary: 1250000, joining_date: '2027-02-15', status: 'Sent', sent_at: '2026-12-28T12:00:00Z' },
];

const getMockApplicants = (vacancyId, params = {}) => {
  let rows = mockApplicants.filter((item) => item.vacancy_id === vacancyId);
  if (params.stage && params.stage !== 'All') rows = rows.filter((item) => item.stage === params.stage);
  if (params.search) {
    const search = String(params.search).toLowerCase();
    rows = rows.filter((item) => `${item.full_name} ${item.email}`.toLowerCase().includes(search));
  }
  if (params.sort === 'keyword_score_asc') rows = [...rows].sort((a, b) => (a.keyword_score ?? 0) - (b.keyword_score ?? 0));
  else if (params.sort === 'keyword_score_desc') rows = [...rows].sort((a, b) => (b.keyword_score ?? 0) - (a.keyword_score ?? 0));
  return rows;
};

const mockApi = {
  async listDepartments() { await delay(); return mockResponse(mockDepartments); },
  async listDesignations() { await delay(); return mockResponse(mockDesignations); },
  async listManagers() { await delay(); return mockResponse(mockManagers); },
  async listInterviewers() { await delay(); return mockResponse(mockInterviewers); },
  async listVacancies(params = {}) { await delay(); return mockResponse(params.created_by ? mockVacancies.filter((item) => item.created_by === params.created_by) : mockVacancies); },
  async createVacancy(vacancy) { await delay(); const row = { ...clone(vacancy), id: nextId('vac'), created_by: 'current-user', posted_at: new Date().toISOString(), interview_count: 0 }; mockVacancies.unshift(row); return mockResponse(row); },
  async updateVacancy(id, vacancy) { await delay(); const index = mockVacancies.findIndex((item) => item.id === id); if (index < 0) throw new Error('Vacancy not found.'); mockVacancies[index] = { ...mockVacancies[index], ...clone(vacancy) }; return mockResponse(mockVacancies[index]); },
  async updateVacancyStatus(id, status) { await delay(); const row = mockVacancies.find((item) => item.id === id); if (!row) throw new Error('Vacancy not found.'); row.status = status; return mockResponse(row); },
  async updateAutoShortlistKeywords(id, keywords) { await delay(); const row = mockVacancies.find((item) => item.id === id); if (!row) throw new Error('Vacancy not found.'); row.auto_shortlist_keywords = clone(keywords); return mockResponse(row); },
  async listApplicants(id, params = {}) { await delay(); return mockResponse(getMockApplicants(id, params)); },
  async createApplicant(id, applicant) { await delay(); const row = { ...clone(applicant), id: nextId('app'), vacancy_id: id, keyword_score: 0, matched_keywords: [], stage: 'Under Review', applied_at: new Date().toISOString() }; mockApplicants.unshift(row); return mockResponse(row); },
  async shortlistApplicant(id) { await delay(); const row = mockApplicants.find((item) => item.id === id); if (!row) throw new Error('Applicant not found.'); row.stage = 'Shortlisted'; return mockResponse(row); },
  async rejectApplicant(id) { await delay(); const row = mockApplicants.find((item) => item.id === id); if (!row) throw new Error('Applicant not found.'); row.stage = 'Rejected'; return mockResponse(row); },
  async updateApplicantStage(id, stage) { await delay(); const row = mockApplicants.find((item) => item.id === id); if (!row) throw new Error('Applicant not found.'); row.stage = stage; return mockResponse(row); },
  async viewApplicantResume(id) { await delay(); const row = mockApplicants.find((item) => item.id === id); if (!row) throw new Error('Applicant not found.'); return mockResponse(row.resume_url); },
  async listInterviews() { await delay(); mockInterviews = loadMockInterviews(); return mockResponse(mockInterviews); },
  async scheduleInterview(interview) { await delay(); const vacancy = mockVacancies.find((item) => item.id === interview.vacancy_id); const applicant = mockApplicants.find((item) => item.id === interview.applicant_id); const row = { ...clone(interview), id: nextId('intv'), candidate_name: applicant?.full_name, job_title: vacancy?.job_title, status: 'Scheduled', assigned_at: new Date().toISOString() }; mockInterviews.unshift(row); persistMockInterviews(); if (applicant) applicant.stage = 'Interview Scheduled'; if (vacancy) vacancy.interview_count = (vacancy.interview_count || 0) + 1; return mockResponse(row); },
  async logInterviewFeedback(id, feedback) { await delay(); mockInterviews = loadMockInterviews(); const row = mockInterviews.find((item) => item.id === id); if (!row) throw new Error('Interview not found.'); Object.assign(row, clone(feedback), { status: feedback.status || feedback.outcome || 'Completed', updated_at: feedback.updated_at || new Date().toISOString() }); persistMockInterviews(); return mockResponse(row); },
  async listOffers() { await delay(); return mockResponse(mockOffers); },
  async generateOffer(offer) { await delay(); const vacancy = mockVacancies.find((item) => item.id === offer.vacancy_id); const applicant = mockApplicants.find((item) => item.id === offer.applicant_id); const row = { ...clone(offer), id: nextId('offer'), candidate_name: applicant?.full_name, job_title: vacancy?.job_title, status: 'Draft' }; mockOffers.unshift(row); return mockResponse(row); },
  async sendOffer(id) { await delay(); const row = mockOffers.find((item) => item.id === id); if (!row) throw new Error('Offer not found.'); row.status = 'Sent'; row.sent_at = new Date().toISOString(); return mockResponse(row); },
  async handoffAcceptedOffer(id) { await delay(); const row = mockOffers.find((item) => item.id === id); if (!row) throw new Error('Offer not found.'); row.status = 'Hired'; row.handoff_at = new Date().toISOString(); const applicant = mockApplicants.find((item) => item.id === row.applicant_id); if (applicant) applicant.stage = 'Hired'; return mockResponse(row); },
};

export const recruitmentService = {
  listDepartments() { return USE_MOCK ? mockApi.listDepartments() : apiRequest('/recruitment/departments'); },
  listDesignations() { return USE_MOCK ? mockApi.listDesignations() : apiRequest('/recruitment/designations'); },
  listManagers() { return USE_MOCK ? mockApi.listManagers() : apiRequest('/recruitment/managers'); },
  listInterviewers() { return USE_MOCK ? mockApi.listInterviewers() : apiRequest('/recruitment/interviewers'); },
  listVacancies(params = {}) { return USE_MOCK ? mockApi.listVacancies(params) : apiRequest(`/recruitment/vacancies${queryString(params)}`); },
  createVacancy(vacancy) { return USE_MOCK ? mockApi.createVacancy(vacancy) : apiRequest('/recruitment/vacancies', { method: 'POST', body: JSON.stringify(vacancy) }); },
  updateVacancy(id, vacancy) { return USE_MOCK ? mockApi.updateVacancy(id, vacancy) : apiRequest(`/recruitment/vacancies/${id}`, { method: 'PUT', body: JSON.stringify(vacancy) }); },
  updateVacancyStatus(id, status) { return USE_MOCK ? mockApi.updateVacancyStatus(id, status) : apiRequest(`/recruitment/vacancies/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); },
  updateAutoShortlistKeywords(id, keywords) { return USE_MOCK ? mockApi.updateAutoShortlistKeywords(id, keywords) : apiRequest(`/recruitment/vacancies/${id}/auto-shortlist`, { method: 'PATCH', body: JSON.stringify({ keywords }) }); },
  listApplicants(id, params = {}) { return USE_MOCK ? mockApi.listApplicants(id, params) : apiRequest(`/recruitment/vacancies/${id}/applicants${queryString(params)}`); },
  createApplicant(id, applicant) { return USE_MOCK ? mockApi.createApplicant(id, applicant) : apiRequest(`/recruitment/vacancies/${id}/applicants`, { method: 'POST', body: JSON.stringify(applicant) }); },
  shortlistApplicant(id) { return USE_MOCK ? mockApi.shortlistApplicant(id) : apiRequest(`/recruitment/applicants/${id}/shortlist`, { method: 'PATCH' }); },
  rejectApplicant(id) { return USE_MOCK ? mockApi.rejectApplicant(id) : apiRequest(`/recruitment/applicants/${id}/reject`, { method: 'PATCH' }); },
  updateApplicantStage(id, stage) { return USE_MOCK ? mockApi.updateApplicantStage(id, stage) : apiRequest(`/recruitment/applicants/${id}/stage`, { method: 'PATCH', body: JSON.stringify({ stage }) }); },
  viewApplicantResume(id) { return USE_MOCK ? mockApi.viewApplicantResume(id) : apiRequest(`/recruitment/applicants/${id}/resume`); },
  listInterviews(params = {}) { return USE_MOCK ? mockApi.listInterviews(params) : apiRequest(`/recruitment/interviews${queryString(params)}`); },
  scheduleInterview(interview) { return USE_MOCK ? mockApi.scheduleInterview(interview) : apiRequest('/recruitment/interviews', { method: 'POST', body: JSON.stringify(interview) }); },
  logInterviewFeedback(id, feedback) { return USE_MOCK ? mockApi.logInterviewFeedback(id, feedback) : apiRequest(`/recruitment/interviews/${id}/feedback`, { method: 'PATCH', body: JSON.stringify(feedback) }); },
  listOffers(params = {}) { return USE_MOCK ? mockApi.listOffers(params) : apiRequest(`/recruitment/offers${queryString(params)}`); },
  generateOffer(offer) { return USE_MOCK ? mockApi.generateOffer(offer) : apiRequest('/recruitment/offers', { method: 'POST', body: JSON.stringify(offer) }); },
  sendOffer(id) { return USE_MOCK ? mockApi.sendOffer(id) : apiRequest(`/recruitment/offers/${id}/send`, { method: 'POST' }); },
  handoffAcceptedOffer(id) { return USE_MOCK ? mockApi.handoffAcceptedOffer(id) : apiRequest(`/recruitment/offers/${id}/handoff`, { method: 'POST' }); },
};
