import {
  mockApplications,
  mockCandidate,
  mockInterviews,
  mockJobs,
  mockNotifications,
} from '../pages/Recruitment/candidatePortal/data/candidatePortalMockData';

const delay = (milliseconds = 250) =>
  new Promise((resolve) => window.setTimeout(resolve, milliseconds));

const copy = (value) => JSON.parse(JSON.stringify(value));
const jobs = copy(mockJobs);
let candidate = copy(mockCandidate);
let applications = copy(mockApplications);
let interviews = copy(mockInterviews);
let notifications = copy(mockNotifications);

export const candidatePortalService = {
  async getJobs() {
    await delay();
    return copy(jobs);
  },

  async getJob(jobId) {
    await delay();
    const job = jobs.find((item) => item.id === jobId);
    if (!job) throw new Error('Job not found.');
    return copy(job);
  },

  async registerCandidate(details) {
    await delay();
    candidate = {
      id: candidate.id,
      fullName: details.fullName.trim(),
      email: details.email.trim().toLowerCase(),
      phone: details.phone.trim(),
    };
    return copy(candidate);
  },

  async authenticateCandidate(email) {
    await delay();
    if (!email?.trim()) throw new Error('Email is required.');
    if (candidate.email.toLowerCase() !== email.trim().toLowerCase()) {
      throw new Error('No mock candidate account exists for this email.');
    }
    return copy(candidate);
  },

  async getCandidate() {
    await delay();
    return copy(candidate);
  },

  async updateCandidate(details) {
    await delay();
    candidate = { ...candidate, ...details };
    return copy(candidate);
  },

  async getApplications(candidateId) {
    await delay();
    return copy(applications.filter((item) => item.candidateId === candidateId));
  },

  async getApplication(applicationId, candidateId) {
    await delay();
    const application = applications.find(
      (item) => item.id === applicationId && item.candidateId === candidateId,
    );
    if (!application) throw new Error('Application not found.');
    return copy(application);
  },

  async submitApplication(application, candidateId) {
    await delay();
    if (applications.some((item) => item.candidateId === candidateId && item.jobId === application.jobId)) {
      throw new Error('You have already applied for this vacancy.');
    }
    const created = {
      id: `application-${applications.length + 1}`,
      candidateId,
      jobId: application.jobId,
      status: 'Applied',
      appliedAt: new Date().toISOString().slice(0, 10),
      resumeFileName: application.resumeFileName,
      coverLetter: application.coverLetter || '',
    };
    applications = [...applications, created];
    return copy(created);
  },

  async getInterviews(candidateId) {
    await delay();
    return copy(interviews.filter((item) => item.candidateId === candidateId));
  },

  async getNotifications(candidateId) {
    await delay();
    return copy(notifications.filter((item) => item.candidateId === candidateId));
  },

  async markNotificationRead(notificationId, candidateId) {
    await delay();
    notifications = notifications.map((item) =>
      item.id === notificationId && item.candidateId === candidateId ? { ...item, read: true } : item,
    );
  },

  async markAllNotificationsRead(candidateId) {
    await delay();
    notifications = notifications.map((item) =>
      item.candidateId === candidateId ? { ...item, read: true } : item,
    );
  },
};
