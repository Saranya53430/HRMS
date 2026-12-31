import { useEffect, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorMessage,
  Input,
  Modal,
  PageHeader,
  Table,
} from '../../components/common';
import { recruitmentService, USE_MOCK } from '../../services/recruitmentService';
import { ROLES, normalizeRole } from '../../utils/roles';
import { ManagerInterviewsView } from './ManagerInterviewsView';

const EMPTY_VACANCY = {
  job_title: '', department_id: '', designation_id: '', job_description: '',
  qualifications: '', experience_required: '', employment_type: '', openings: '',
  location: '', salary_min: '', salary_max: '', application_deadline: '',
  status: '', auto_shortlist_keywords: '',
};
const EMPTY_INTERVIEW = {
  vacancy_id: '', applicant_id: '', interview_date: '', interview_time: '',
  mode: '', interviewer_id: '', manager_id: '', meeting_link: '', location: '',
};
const EMPTY_OFFER = { applicant_id: '', vacancy_id: '', salary: '', joining_date: '' };
const EMPTY_CANDIDATE = { full_name: '', email: '', phone: '', resume_url: '' };
const STAGE_TABS = [
  ['All', 'All Applicants'], ['Auto-Shortlisted', 'Auto-Shortlisted'],
  ['Manual Shortlist', 'Manual Shortlist'], ['Under Review', 'Under Review'],
  ['Interview Scheduled', 'Interviews'], ['Offer Accepted', 'Offers & Hired'],
];
const PAGE_SIZE = 10;

const unwrap = (response) => response?.data ?? response ?? [];
const errorMessage = (error) => error?.message || 'Unable to complete the request.';
const statusTone = (status) => {
  const value = String(status || '').toLowerCase();
  if (value === 'active' || value === 'selected' || value === 'shortlisted' || value === 'offer accepted' || value === 'hired') return 'emerald';
  if (value === 'draft' || value === 'under review' || value === 'pending') return 'amber';
  if (value === 'closed' || value === 'rejected') return 'rose';
  if (value === 'interview scheduled' || value === 'interview') return 'sky';
  return 'indigo';
};
const stageTone = (stage) => statusTone(stage);
const formatDate = (value) => value ? new Date(value).toLocaleDateString() : '—';
const readCurrentUser = () => {
  try {
    const raw = localStorage.getItem('hrms_placeholder_user');
    const user = raw ? JSON.parse(raw) : null;
    return user ? {
      id: user.id || user.user_id || user.employee_id || user.email,
      role: user.role,
    } : null;
  } catch {
    return null;
  }
};
const isAdmin = (user) => String(user?.role || '').toLowerCase() === 'admin';
const normalizeVacancies = (response) => {
  const value = unwrap(response);
  return Array.isArray(value) ? value : value?.vacancies || value?.items || [];
};
const normalizeList = (response) => {
  const value = unwrap(response);
  return Array.isArray(value) ? value : value?.items || value?.results || value?.offers || value?.interviews || value?.applicants || [];
};
const normalizeOptions = (response) => {
  const value = unwrap(response);
  return Array.isArray(value)
    ? value
    : value?.items || value?.results || value?.departments || value?.designations ||
      value?.managers || value?.interviewers || value?.users || [];
};
const isThisWeek = (value) => {
  if (!value) return false;
  const date = new Date(value);
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return date >= start && date < end;
};

function Skeleton({ table = false, grid = false }) {
  if (table) {
    return (
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="grid grid-cols-6 gap-3">
            {[0, 1, 2, 3, 4, 5].map((cell) => (
              <div key={cell} className="h-4 animate-pulse rounded bg-slate-100" />
            ))}
          </div>
        ))}
      </div>
    );
  }
  if (grid) {
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="h-52 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
      ))}
    </div>
  );
}

function Field({ label, name, value, onChange, type = 'text', placeholder = '', required = false }) {
  return (
    <Input
      label={label}
      name={name}
      id={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
    />
  );
}

function SelectField({ label, name, value, onChange, children, required = false }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">{label}</label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
      >
        {children}
      </select>
    </div>
  );
}

function OptionDropdown({
  label,
  name,
  value,
  onChange,
  options,
  loading,
  error,
  emptyMessage,
  disabled = false,
  required = false,
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">{label}</label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled || loading || Boolean(error) || options.length === 0}
        className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-50"
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>{option.label}</option>
        ))}
      </select>
      {loading && <p className="text-xs text-slate-500">Loading options...</p>}
      {!loading && error && <p className="text-xs text-rose-600">{error}</p>}
      {!loading && !error && options.length === 0 && <p className="text-xs text-slate-500">{emptyMessage}</p>}
    </div>
  );
}

function HrRecruitmentPage() {
  const [tab, setTab] = useState('overview');
  const [activeView, setActiveView] = useState('overview');
  const [selectedVacancy, setSelectedVacancy] = useState(null);
  const [vacancies, setVacancies] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [applicantSearch, setApplicantSearch] = useState('');
  const [sort, setSort] = useState('keyword_score_desc');
  const [page, setPage] = useState(1);
  const [vacancyForm, setVacancyForm] = useState(EMPTY_VACANCY);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [designationOptions, setDesignationOptions] = useState([]);
  const [managerOptions, setManagerOptions] = useState([]);
  const [interviewerOptions, setInterviewerOptions] = useState([]);
  const [applicantOptions, setApplicantOptions] = useState([]);
  const [optionLoading, setOptionLoading] = useState({ departments: true, designations: true, managers: true, interviewers: true });
  const [optionErrors, setOptionErrors] = useState({});
  const [applicantOptionsLoading, setApplicantOptionsLoading] = useState(false);
  const [applicantOptionsError, setApplicantOptionsError] = useState('');
  const [keywordModal, setKeywordModal] = useState(false);
  const [keywords, setKeywords] = useState('');
  const [candidateForm, setCandidateForm] = useState(EMPTY_CANDIDATE);
  const [interviewForm, setInterviewForm] = useState(EMPTY_INTERVIEW);
  const [feedbackForm, setFeedbackForm] = useState({ interview_id: '', feedback: '', outcome: '' });
  const [offerForm, setOfferForm] = useState(EMPTY_OFFER);
  const [actionBusy, setActionBusy] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState(null);

  const currentUser = readCurrentUser();
  const currentUserId = currentUser?.id || (USE_MOCK ? 'current-user' : undefined);
  const admin = isAdmin(currentUser);

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      if (!admin && !currentUserId) throw new Error('Current user identity is unavailable for creator-only vacancy access.');
      const vacancyResponse = await recruitmentService.listVacancies(
        admin ? {} : { created_by: currentUserId },
      );
      let nextVacancies = normalizeVacancies(vacancyResponse);
      if (!admin) nextVacancies = nextVacancies.filter((item) => item.created_by === currentUserId);
      const [interviewResponse, offerResponse] = await Promise.all([
        recruitmentService.listInterviews(),
        recruitmentService.listOffers(),
      ]);
      const applicantLists = await Promise.all(
        nextVacancies.map((vacancy) => recruitmentService.listApplicants(vacancy.id)),
      );
      setVacancies(nextVacancies);
      setInterviews(normalizeList(interviewResponse));
      setOffers(normalizeList(offerResponse));
      setApplicants(applicantLists.flatMap((response) => normalizeList(response)));
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
    const loadDropdownOptions = async () => {
      const requests = [
        ['departments', recruitmentService.listDepartments()],
        ['designations', recruitmentService.listDesignations()],
        ['managers', recruitmentService.listManagers()],
        ['interviewers', recruitmentService.listInterviewers()],
      ];
      await Promise.all(requests.map(async ([key, request]) => {
        try {
          const response = await request;
          const options = normalizeOptions(response).map((item) => ({
            id: item.id ?? item.department_id ?? item.designation_id ?? item.user_id ?? item.employee_id,
            label: item.name ?? item.department_name ?? item.title ?? item.designation_title ??
              item.full_name ?? item.employee_name ?? item.email,
          })).filter((item) => item.id !== undefined && item.id !== null && item.label);
          if (key === 'departments') setDepartmentOptions(options);
          if (key === 'designations') setDesignationOptions(options);
          if (key === 'managers') setManagerOptions(options);
          if (key === 'interviewers') setInterviewerOptions(options);
        } catch (requestError) {
          setOptionErrors((current) => ({ ...current, [key]: errorMessage(requestError) }));
        } finally {
          setOptionLoading((current) => ({ ...current, [key]: false }));
        }
      }));
    };
    loadDropdownOptions();
  }, []);

  const loadApplicantOptions = async (vacancyId) => {
    if (!vacancyId) {
      setApplicantOptions([]);
      setApplicantOptionsError('');
      return;
    }
    setApplicantOptionsLoading(true);
    setApplicantOptionsError('');
    try {
      const response = await recruitmentService.listApplicants(vacancyId);
      setApplicantOptions(normalizeList(response).map((item) => ({
        id: item.id ?? item.applicant_id,
        label: item.full_name ?? item.name ?? item.email ?? item.applicant_id,
      })).filter((item) => item.id !== undefined && item.id !== null && item.label));
    } catch (requestError) {
      setApplicantOptionsError(errorMessage(requestError));
    } finally {
      setApplicantOptionsLoading(false);
    }
  };

  const openVacancyModal = (vacancy = null) => {
    setModalError('');
    setVacancyForm(vacancy ? {
      id: vacancy.id,
      job_title: vacancy.job_title || '',
      department_id: vacancy.department_id || '',
      designation_id: vacancy.designation_id || '',
      job_description: vacancy.job_description || '',
      qualifications: vacancy.qualifications || '',
      experience_required: vacancy.experience_required || '',
      employment_type: vacancy.employment_type || '',
      openings: vacancy.openings ?? '',
      location: vacancy.location || '',
      salary_min: vacancy.salary_min ?? '',
      salary_max: vacancy.salary_max ?? '',
      application_deadline: vacancy.application_deadline || '',
      status: vacancy.status || '',
      auto_shortlist_keywords: Array.isArray(vacancy.auto_shortlist_keywords)
        ? vacancy.auto_shortlist_keywords.join(', ')
        : vacancy.auto_shortlist_keywords || '',
    } : EMPTY_VACANCY);
    setActiveView('vacancy-form');
  };

  const saveVacancy = async (event, statusOverride) => {
    event?.preventDefault();
    setActionBusy(true);
    setModalError('');
    try {
      const payload = {
        ...vacancyForm,
        status: statusOverride || vacancyForm.status,
        openings: vacancyForm.openings === '' ? undefined : Number(vacancyForm.openings),
        salary_min: vacancyForm.salary_min === '' ? undefined : Number(vacancyForm.salary_min),
        salary_max: vacancyForm.salary_max === '' ? undefined : Number(vacancyForm.salary_max),
        auto_shortlist_keywords: vacancyForm.auto_shortlist_keywords
          .split(',').map((item) => item.trim()).filter(Boolean),
      };
      if (vacancyForm.id) await recruitmentService.updateVacancy(vacancyForm.id, payload);
      else await recruitmentService.createVacancy(payload);
      setActiveView('overview');
      await loadOverview();
    } catch (requestError) {
      setModalError(errorMessage(requestError));
    } finally {
      setActionBusy(false);
    }
  };

  const openApplicants = async (vacancy) => {
    setSelectedVacancy(vacancy);
    setActiveView('applicants');
    setStageFilter('All');
    setApplicantSearch('');
    setPage(1);
    setLoading(true);
    setError('');
    try {
      const response = await recruitmentService.listApplicants(vacancy.id, {
        stage: 'All',
        sort,
        search: '',
      });
      setApplicants(normalizeList(response));
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const applicantAction = async (applicant, action) => {
    setActionBusy(true);
    setModalError('');
    try {
      if (action === 'shortlist') await recruitmentService.shortlistApplicant(applicant.id);
      if (action === 'reject') await recruitmentService.rejectApplicant(applicant.id);
      if (action === 'stage') await recruitmentService.updateApplicantStage(applicant.id, applicant.stage);
      await openApplicants(selectedVacancy);
    } catch (requestError) {
      setModalError(errorMessage(requestError));
    } finally {
      setActionBusy(false);
    }
  };

  const viewResume = async (applicant) => {
    setModalError('');
    try {
      const response = await recruitmentService.viewApplicantResume(applicant.id);
      const value = unwrap(response);
      const url = typeof value === 'string' ? value : value?.url || value?.resume_url;
      if (!url) throw new Error('The resume URL was not returned by the API.');
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (requestError) {
      setModalError(errorMessage(requestError));
    }
  };

  const saveKeywords = async () => {
    setActionBusy(true);
    setModalError('');
    try {
      const next = keywords.split(',').map((item) => item.trim()).filter(Boolean);
      await recruitmentService.updateAutoShortlistKeywords(selectedVacancy.id, next);
      setKeywordModal(false);
      await openApplicants(selectedVacancy);
    } catch (requestError) {
      setModalError(errorMessage(requestError));
    } finally {
      setActionBusy(false);
    }
  };

  const createCandidate = async (event) => {
    event.preventDefault();
    setActionBusy(true);
    setModalError('');
    try {
      await recruitmentService.createApplicant(selectedVacancy.id, candidateForm);
      setCandidateForm(EMPTY_CANDIDATE);
      setActiveView('applicants');
      await openApplicants(selectedVacancy);
    } catch (requestError) {
      setModalError(errorMessage(requestError));
    } finally {
      setActionBusy(false);
    }
  };

  const scheduleInterview = async (event) => {
    event.preventDefault();
    setActionBusy(true);
    setModalError('');
    try {
      await recruitmentService.scheduleInterview(interviewForm);
      setInterviewForm(EMPTY_INTERVIEW);
      setActiveView('overview');
      await loadOverview();
    } catch (requestError) {
      setModalError(errorMessage(requestError));
    } finally {
      setActionBusy(false);
    }
  };

  const logFeedback = async (event) => {
    event.preventDefault();
    setActionBusy(true);
    setModalError('');
    try {
      await recruitmentService.logInterviewFeedback(feedbackForm.interview_id, {
        feedback: feedbackForm.feedback,
        outcome: feedbackForm.outcome,
      });
      setActiveView('overview');
      await loadOverview();
    } catch (requestError) {
      setModalError(errorMessage(requestError));
    } finally {
      setActionBusy(false);
    }
  };

  const generateOffer = async (event) => {
    event.preventDefault();
    setActionBusy(true);
    setModalError('');
    try {
      const created = await recruitmentService.generateOffer(offerForm);
      const offerId = created?.data?.id || created?.id;
      if (offerId) await recruitmentService.sendOffer(offerId);
      setActiveView('overview');
      await loadOverview();
    } catch (requestError) {
      setModalError(errorMessage(requestError));
    } finally {
      setActionBusy(false);
    }
  };

  const handoffOffer = async (offer) => {
    setActionBusy(true);
    setModalError('');
    try {
      await recruitmentService.handoffAcceptedOffer(offer.id);
      await loadOverview();
    } catch (requestError) {
      setModalError(errorMessage(requestError));
    } finally {
      setActionBusy(false);
    }
  };

  const exportApplicants = () => {
    const rows = filteredApplicants.map((applicant) => [
      applicant.full_name || applicant.name || '',
      applicant.email || '',
      applicant.keyword_score ?? '',
      Array.isArray(applicant.matched_keywords)
        ? applicant.matched_keywords.join(', ')
        : applicant.matched_keywords || '',
      applicant.applied_at || applicant.application_date || '',
      applicant.stage || applicant.status || '',
    ]);
    const csv = [
      ['Candidate Name', 'Email', 'Keyword Match Score', 'Matching Keywords', 'Application Date', 'Stage'],
      ...rows,
    ].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'applicant-list.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredVacancies = vacancies.filter((vacancy) =>
    (!search || String(vacancy.job_title || '').toLowerCase().includes(search.toLowerCase())) &&
    (!departmentFilter || String(vacancy.department_id) === departmentFilter) &&
    (!statusFilter || vacancy.status === statusFilter),
  );
  const statusOptions = [...new Set(vacancies.map((item) => item.status).filter(Boolean))]
    .map((status) => ({ id: status, label: status }));
  const vacancyOptions = vacancies.map((vacancy) => ({
    id: vacancy.id,
    label: vacancy.job_title || vacancy.id,
  })).filter((item) => item.id !== undefined && item.id !== null && item.label);
  const filteredApplicants = applicants.filter((applicant) => {
    const stage = applicant.stage || applicant.status || '';
    const stageMatch = stageFilter === 'All'
      || (stageFilter === 'Manual Shortlist' && stage === 'Shortlisted')
      || (stageFilter === 'Under Review' && ['Under Review', 'Applied'].includes(stage))
      || (stageFilter === 'Interviews' && stage === 'Interview Scheduled')
      || (stageFilter === 'Offers & Hired' && ['Offer Accepted', 'Selected', 'Hired'].includes(stage))
      || stage === stageFilter;
    const haystack = `${applicant.full_name || applicant.name || ''} ${applicant.email || ''}`.toLowerCase();
    return stageMatch && (!applicantSearch || haystack.includes(applicantSearch.toLowerCase()));
  }).sort((a, b) => sort === 'keyword_score_asc'
    ? (a.keyword_score ?? 0) - (b.keyword_score ?? 0)
    : (b.keyword_score ?? 0) - (a.keyword_score ?? 0));
  const pageCount = Math.ceil(filteredApplicants.length / PAGE_SIZE);
  const pagedApplicants = filteredApplicants.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalApplicants = applicants.length;
  const interviewWeek = interviews.filter((item) => isThisWeek(item.interview_date || item.date)).length;
  const hiredOffers = offers.filter((item) => ['Accepted', 'Hired', 'Selected'].includes(item.status)).length;
  const applicantColumns = [
    { key: 'candidate', header: 'Candidate Name & Info', render: (row) => (
      <div><p className="font-medium text-slate-900">{row.full_name || row.name || '—'}</p><p className="text-xs text-slate-500">{row.email || '—'}</p></div>
    ) },
    { key: 'score', header: 'Keyword Match Score', render: (row) => (
      <Badge tone={row.keyword_score == null ? 'neutral' : row.keyword_score >= 70 ? 'emerald' : 'amber'}>
        {row.keyword_score == null ? '—' : `${row.keyword_score}%`}
      </Badge>
    ) },
    { key: 'keywords', header: 'Matching Keywords Detected', render: (row) => (
      <span>{Array.isArray(row.matched_keywords) ? row.matched_keywords.join(', ') : row.matched_keywords || '—'}</span>
    ) },
    { key: 'applied_at', header: 'Application Date', render: (row) => <span>{formatDate(row.applied_at || row.application_date)}</span> },
    { key: 'stage', header: 'Stage Status', render: (row) => (
      <Badge tone={stageTone(row.stage || row.status)}>{row.stage || row.status || '—'}</Badge>
    ) },
    { key: 'actions', header: 'Actions', render: (row) => {
      const stage = row.stage || row.status || '';
      return (
        <div className="flex flex-wrap gap-1.5">
          {['Shortlisted', 'Auto-Shortlisted'].includes(stage) && (
            <>
              <Button size="sm" onClick={() => {
                setInterviewForm({ ...EMPTY_INTERVIEW, vacancy_id: selectedVacancy.id, applicant_id: row.id });
                loadApplicantOptions(selectedVacancy.id);
                setSelectedApplicant(row);
                setActiveView('schedule-interview');
              }}>Schedule Interview</Button>
              <Button size="sm" variant="secondary" onClick={() => viewResume(row)}>View Resume</Button>
            </>
          )}
          {['Under Review', 'Applied'].includes(stage) && (
            <>
              <Button size="sm" onClick={() => applicantAction(row, 'shortlist')}>Shortlist</Button>
              <Button size="sm" variant="danger" onClick={() => applicantAction(row, 'reject')}>Reject</Button>
              <Button size="sm" variant="secondary" onClick={() => viewResume(row)}>View Resume</Button>
            </>
          )}
          {stage === 'Selected' && (
            <>
              <Button size="sm" onClick={() => {
                setOfferForm({ ...EMPTY_OFFER, applicant_id: row.id, vacancy_id: selectedVacancy.id });
                setActiveView('offer-form');
              }}>Generate Offer</Button>
              <Button size="sm" variant="secondary" onClick={() => viewResume(row)}>View Resume</Button>
            </>
          )}
          {stage === 'Offer Accepted' && (
            <Button size="sm" onClick={() => handoffOffer({ id: row.offer_id })}>Send to Employee Management</Button>
          )}
        </div>
      );
    } },
  ];

  const interviewColumns = [
    { key: 'candidate', header: 'Candidate', render: (row) => <span>{row.candidate_name || row.applicant_name || row.applicant_id || '—'}</span> },
    { key: 'vacancy', header: 'Vacancy', render: (row) => <span>{row.job_title || row.vacancy_id || '—'}</span> },
    { key: 'date', header: 'Date', render: (row) => <span>{formatDate(row.interview_date || row.date)}</span> },
    { key: 'time', header: 'Time', render: (row) => <span>{row.interview_time || row.time || '—'}</span> },
    { key: 'mode', header: 'Mode', render: (row) => <Badge tone="sky">{row.mode || '—'}</Badge> },
    { key: 'status', header: 'Status', render: (row) => <Badge tone={statusTone(row.status)}>{row.status || 'Scheduled'}</Badge> },
    { key: 'actions', header: 'Actions', render: (row) => (
      <Button size="sm" variant="secondary" onClick={() => {
        setFeedbackForm({ interview_id: row.id, feedback: '', outcome: '' });
        setActiveView('feedback-form');
      }}>Log Feedback</Button>
    ) },
  ];
  const offerColumns = [
    { key: 'candidate', header: 'Candidate', render: (row) => <span>{row.candidate_name || row.applicant_name || row.applicant_id || '—'}</span> },
    { key: 'vacancy', header: 'Vacancy', render: (row) => <span>{row.job_title || row.vacancy_id || '—'}</span> },
    { key: 'salary', header: 'Salary', render: (row) => <span>{row.salary ?? '—'}</span> },
    { key: 'joining', header: 'Joining Date', render: (row) => <span>{formatDate(row.joining_date)}</span> },
    { key: 'status', header: 'Status', render: (row) => <Badge tone={statusTone(row.status)}>{row.status || '—'}</Badge> },
    { key: 'actions', header: 'Actions', render: (row) => (
      row.status === 'Accepted'
        ? <Button size="sm" onClick={() => handoffOffer(row)}>Send to Employee Management</Button>
        : <span>—</span>
    ) },
  ];

  const renderVacancyGrid = () => (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {filteredVacancies.map((vacancy) => {
        const vacancyApplicants = applicants.filter((item) => item.vacancy_id === vacancy.id);
        return (
          <Card key={vacancy.id} title={vacancy.job_title || '—'} subtitle={vacancy.department_name || vacancy.department_id || '—'}
            action={<Badge tone={statusTone(vacancy.status)}>{vacancy.status || '—'}</Badge>}
          >
            <div className="space-y-4">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Posted: {formatDate(vacancy.posted_at || vacancy.created_at)}</span>
                <span>ID: {vacancy.id || '—'}</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div><p className="text-lg font-semibold text-slate-900">{vacancyApplicants.length}</p><p className="text-xs text-slate-500">Applicants</p></div>
                <div><p className="text-lg font-semibold text-slate-900">{vacancy.openings ?? '—'}</p><p className="text-xs text-slate-500">Openings</p></div>
                <div><p className="text-lg font-semibold text-slate-900">{vacancy.interview_count ?? '—'}</p><p className="text-xs text-slate-500">Interviews</p></div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => openApplicants(vacancy)}>View Applicants</Button>
                <Button size="sm" variant="secondary" onClick={() => openVacancyModal(vacancy)}>Edit</Button>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );

  if (activeView === 'schedule-interview') {
    const summaryApplicant = selectedApplicant || applicantOptions.find((item) => item.id === interviewForm.applicant_id);
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3">
          <Button variant="ghost" size="sm" className="w-fit" onClick={() => setActiveView('overview')}>← Back</Button>
          <p className="text-xs text-slate-500">Dashboard &gt; Recruitment Management &gt; Schedule Interview</p>
        </div>
        <PageHeader title="Schedule Interview" description="Set the interview details and notify the candidate and manager." />
        {modalError && <ErrorMessage message={modalError} />}
        {summaryApplicant && (
          <Card title="Selected Candidate" subtitle="Candidate summary for this interview">
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <div><p className="font-semibold text-slate-900">{summaryApplicant.full_name || summaryApplicant.name || summaryApplicant.label}</p><p className="text-slate-500">{summaryApplicant.email || 'Candidate'}</p></div>
              {summaryApplicant.keyword_score != null && <Badge tone="emerald">{summaryApplicant.keyword_score}% keyword match</Badge>}
              {summaryApplicant.stage && <Badge tone={stageTone(summaryApplicant.stage)}>{summaryApplicant.stage}</Badge>}
            </div>
          </Card>
        )}
        <Card>
          <form onSubmit={scheduleInterview} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <OptionDropdown label="Vacancy" name="vacancy_id" value={interviewForm.vacancy_id}
                onChange={(e) => { setInterviewForm({ ...interviewForm, vacancy_id: e.target.value, applicant_id: '' }); setSelectedApplicant(null); loadApplicantOptions(e.target.value); }}
                options={vacancyOptions} loading={loading} error={error} emptyMessage="No vacancies available." required />
              <OptionDropdown label="Applicant" name="applicant_id" value={interviewForm.applicant_id}
                onChange={(e) => { setInterviewForm({ ...interviewForm, applicant_id: e.target.value }); setSelectedApplicant(applicants.find((item) => item.id === e.target.value) || null); }}
                options={applicantOptions} loading={applicantOptionsLoading} error={applicantOptionsError}
                emptyMessage="No applicants available." disabled={!interviewForm.vacancy_id} required />
              <Field label="Date" name="interview_date" type="date" value={interviewForm.interview_date} onChange={(e) => setInterviewForm({ ...interviewForm, interview_date: e.target.value })} required />
              <Field label="Time" name="interview_time" type="time" value={interviewForm.interview_time} onChange={(e) => setInterviewForm({ ...interviewForm, interview_time: e.target.value })} required />
              <SelectField label="Mode" name="mode" value={interviewForm.mode} onChange={(e) => setInterviewForm({ ...interviewForm, mode: e.target.value })} required>
                <option value="">Select mode</option><option value="Online">Online</option><option value="In-Person">In-Person</option><option value="Phone">Phone</option>
              </SelectField>
              <OptionDropdown label="Interviewer" name="interviewer_id" value={interviewForm.interviewer_id}
                onChange={(e) => setInterviewForm({ ...interviewForm, interviewer_id: e.target.value })}
                options={interviewerOptions} loading={optionLoading.interviewers} error={optionErrors.interviewers} emptyMessage="No interviewers available." />
              <OptionDropdown label="Hiring Manager" name="manager_id" value={interviewForm.manager_id}
                onChange={(e) => setInterviewForm({ ...interviewForm, manager_id: e.target.value })}
                options={managerOptions} loading={optionLoading.managers} error={optionErrors.managers} emptyMessage="No managers available." />
              <Field label="Meeting Link" name="meeting_link" value={interviewForm.meeting_link} onChange={(e) => setInterviewForm({ ...interviewForm, meeting_link: e.target.value })} />
              <Field label="Location" name="location" value={interviewForm.location} onChange={(e) => setInterviewForm({ ...interviewForm, location: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="interview_notes" className="block text-sm font-medium text-slate-700">Notes</label>
              <textarea id="interview_notes" name="notes" value={interviewForm.notes || ''} onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                className="block min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-5">
              <Button variant="secondary" onClick={() => setActiveView('overview')}>Cancel</Button>
              <Button type="submit" disabled={actionBusy}>{actionBusy ? 'Saving...' : 'Save & Notify Candidate & Manager'}</Button>
            </div>
          </form>
        </Card>
      </div>
    );
  }

  if (activeView === 'offer-form') {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" className="w-fit" onClick={() => setActiveView('overview')}>← Back</Button>
        <p className="text-xs text-slate-500">Dashboard &gt; Recruitment Management &gt; Generate Offer</p>
        <PageHeader title="Generate & Send Offer" description="Create the offer and send it to the selected candidate." />
        {modalError && <ErrorMessage message={modalError} />}
        <Card><form onSubmit={generateOffer} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Salary" name="salary" type="number" value={offerForm.salary} onChange={(e) => setOfferForm({ ...offerForm, salary: e.target.value })} required />
            <Field label="Joining Date" name="joining_date" type="date" value={offerForm.joining_date} onChange={(e) => setOfferForm({ ...offerForm, joining_date: e.target.value })} required />
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-5">
            <Button variant="secondary" onClick={() => setActiveView('overview')}>Cancel</Button>
            <Button type="submit" disabled={actionBusy}>{actionBusy ? 'Generating...' : 'Generate & Send Offer'}</Button>
          </div>
        </form></Card>
      </div>
    );
  }

  if (activeView === 'candidate-form') {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" className="w-fit" onClick={() => setActiveView('applicants')}>← Back to Applicants</Button>
        <PageHeader title="Add Candidate Manually" description={`Add a candidate to ${selectedVacancy?.job_title || 'the selected vacancy'}.`} />
        {modalError && <ErrorMessage message={modalError} />}
        <Card><form onSubmit={createCandidate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Full Name" name="full_name" value={candidateForm.full_name} onChange={(e) => setCandidateForm({ ...candidateForm, full_name: e.target.value })} required />
            <Field label="Email" name="email" type="email" value={candidateForm.email} onChange={(e) => setCandidateForm({ ...candidateForm, email: e.target.value })} required />
            <Field label="Phone" name="phone" value={candidateForm.phone} onChange={(e) => setCandidateForm({ ...candidateForm, phone: e.target.value })} />
            <Field label="Resume URL" name="resume_url" value={candidateForm.resume_url} onChange={(e) => setCandidateForm({ ...candidateForm, resume_url: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-5"><Button variant="secondary" onClick={() => setActiveView('applicants')}>Cancel</Button><Button type="submit" disabled={actionBusy}>{actionBusy ? 'Adding...' : 'Add Candidate'}</Button></div>
        </form></Card>
      </div>
    );
  }

  if (activeView === 'feedback-form') {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" className="w-fit" onClick={() => setActiveView('overview')}>← Back</Button>
        <PageHeader title="Log Interview Feedback" description="Record the interviewer feedback and outcome." />
        {modalError && <ErrorMessage message={modalError} />}
        <Card><form onSubmit={logFeedback} className="space-y-4">
          <div className="space-y-1.5"><label htmlFor="feedback" className="block text-sm font-medium text-slate-700">Feedback</label><textarea id="feedback" name="feedback" required value={feedbackForm.feedback} onChange={(e) => setFeedbackForm({ ...feedbackForm, feedback: e.target.value })} className="block min-h-28 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" /></div>
          <Field label="Outcome" name="outcome" value={feedbackForm.outcome} onChange={(e) => setFeedbackForm({ ...feedbackForm, outcome: e.target.value })} required />
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-5"><Button variant="secondary" onClick={() => setActiveView('overview')}>Cancel</Button><Button type="submit" disabled={actionBusy}>{actionBusy ? 'Saving...' : 'Save Feedback'}</Button></div>
        </form></Card>
      </div>
    );
  }

  if (activeView === 'vacancy-form') {
    const isEdit = Boolean(vacancyForm.id);
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3">
          <Button variant="ghost" size="sm" className="w-fit" onClick={() => setActiveView('overview')}>
            ← Back to Vacancies
          </Button>
          <p className="text-xs text-slate-500">
            Dashboard &gt; Recruitment Management &gt; {isEdit ? 'Edit Vacancy' : 'Post New Vacancy'}
          </p>
        </div>
        <PageHeader
          title={isEdit ? 'Edit Vacancy' : 'Post New Vacancy'}
          description="Vacancy details and automated shortlisting configuration."
        />
        {modalError && <ErrorMessage message={modalError} />}
        <Card>
          <form onSubmit={(event) => saveVacancy(event, 'Active')} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Job Title" name="job_title" value={vacancyForm.job_title} onChange={(e) => setVacancyForm({ ...vacancyForm, job_title: e.target.value })} required />
              <OptionDropdown label="Department" name="department_id" value={vacancyForm.department_id}
                onChange={(e) => setVacancyForm({ ...vacancyForm, department_id: e.target.value })}
                options={departmentOptions} loading={optionLoading.departments} error={optionErrors.departments}
                emptyMessage="No departments available." required />
              <OptionDropdown label="Designation" name="designation_id" value={vacancyForm.designation_id}
                onChange={(e) => setVacancyForm({ ...vacancyForm, designation_id: e.target.value })}
                options={designationOptions} loading={optionLoading.designations} error={optionErrors.designations}
                emptyMessage="No designations available." />
              <Field label="Employment Type" name="employment_type" value={vacancyForm.employment_type} onChange={(e) => setVacancyForm({ ...vacancyForm, employment_type: e.target.value })} />
              <Field label="Openings" name="openings" type="number" value={vacancyForm.openings} onChange={(e) => setVacancyForm({ ...vacancyForm, openings: e.target.value })} />
              <Field label="Location" name="location" value={vacancyForm.location} onChange={(e) => setVacancyForm({ ...vacancyForm, location: e.target.value })} />
              <Field label="Salary Min" name="salary_min" type="number" value={vacancyForm.salary_min} onChange={(e) => setVacancyForm({ ...vacancyForm, salary_min: e.target.value })} />
              <Field label="Salary Max" name="salary_max" type="number" value={vacancyForm.salary_max} onChange={(e) => setVacancyForm({ ...vacancyForm, salary_max: e.target.value })} />
              <Field label="Application Deadline" name="application_deadline" type="date" value={vacancyForm.application_deadline} onChange={(e) => setVacancyForm({ ...vacancyForm, application_deadline: e.target.value })} />
              <Field label="Status" name="status" value={vacancyForm.status} onChange={(e) => setVacancyForm({ ...vacancyForm, status: e.target.value })} />
              <Field label="Experience Required" name="experience_required" value={vacancyForm.experience_required} onChange={(e) => setVacancyForm({ ...vacancyForm, experience_required: e.target.value })} />
            </div>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="job_description" className="block text-sm font-medium text-slate-700">Job Description</label>
                <textarea id="job_description" name="job_description" value={vacancyForm.job_description}
                  onChange={(e) => setVacancyForm({ ...vacancyForm, job_description: e.target.value })}
                  className="block min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="qualifications" className="block text-sm font-medium text-slate-700">Qualifications</label>
                <textarea id="qualifications" name="qualifications" value={vacancyForm.qualifications}
                  onChange={(e) => setVacancyForm({ ...vacancyForm, qualifications: e.target.value })}
                  className="block min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="auto_shortlist_keywords" className="block text-sm font-medium text-slate-700">Auto-Shortlist Keywords (comma-separated)</label>
                <textarea id="auto_shortlist_keywords" name="auto_shortlist_keywords" value={vacancyForm.auto_shortlist_keywords}
                  onChange={(e) => setVacancyForm({ ...vacancyForm, auto_shortlist_keywords: e.target.value })}
                  className="block min-h-24 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5">
              <Button variant="secondary" onClick={() => setActiveView('overview')}>Cancel</Button>
              <Button variant="secondary" disabled={actionBusy} onClick={() => saveVacancy(null, 'Draft')}>
                {actionBusy ? 'Saving...' : 'Save Draft'}
              </Button>
              <Button type="submit" disabled={actionBusy}>
                {actionBusy ? 'Publishing...' : 'Publish Vacancy'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    );
  }

  if (activeView === 'applicants' && selectedVacancy) {
    const keywordsActive = Array.isArray(selectedVacancy.auto_shortlist_keywords)
      ? selectedVacancy.auto_shortlist_keywords
      : String(selectedVacancy.auto_shortlist_keywords || '').split(',').map((item) => item.trim()).filter(Boolean);
    const autoCount = applicants.filter((item) => item.stage === 'Auto-Shortlisted').length;
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3">
          <Button variant="ghost" size="sm" className="w-fit" onClick={() => {
            setActiveView('overview');
            setSelectedVacancy(null);
            loadOverview();
          }}>← Back to Vacancies</Button>
          <p className="text-xs text-slate-500">Dashboard &gt; Recruitment Management &gt; {selectedVacancy.job_title || 'Vacancy'} Applicants</p>
        </div>
        <PageHeader title={`${selectedVacancy.job_title || 'Vacancy'} — Applicants`}
          description={`${applicants.length} applicants • Vacancy ID ${selectedVacancy.id || '—'} • ${selectedVacancy.department_name || selectedVacancy.department_id || '—'} • Posted ${formatDate(selectedVacancy.posted_at || selectedVacancy.created_at)}`}
          actions={<>
            <Button variant="secondary" onClick={() => openVacancyModal(selectedVacancy)}>Vacancy Settings</Button>
            <Button onClick={() => setActiveView('candidate-form')}>+ Add Candidate Manually</Button>
          </>}
        />
        {error && <ErrorMessage message={error} onRetry={() => openApplicants(selectedVacancy)} />}
        {modalError && <ErrorMessage message={modalError} />}
        <Card title="Automated Shortlisting Rules Active" subtitle={`${autoCount} applicants auto-shortlisted from real application data.`}
          action={<Button size="sm" variant="secondary" onClick={() => {
            setKeywords(keywordsActive.join(', '));
            setKeywordModal(true);
          }}>Edit Keywords</Button>}
        >
          <div className="flex flex-wrap gap-2">
            {keywordsActive.length ? keywordsActive.map((item) => <Badge key={item} tone="neutral">{item}</Badge>) : <span className="text-sm text-slate-500">No keywords configured.</span>}
          </div>
        </Card>
        <div className="flex flex-wrap gap-2 border-b border-slate-200">
          {STAGE_TABS.map(([value, label]) => {
            const count = value === 'All' ? applicants.length : applicants.filter((item) =>
              (item.stage || item.status) === value ||
              (value === 'Under Review' && ['Under Review', 'Applied'].includes(item.stage || item.status)) ||
              (value === 'Manual Shortlist' && (item.stage || item.status) === 'Shortlisted') ||
              (value === 'Interviews' && (item.stage || item.status) === 'Interview Scheduled') ||
              (value === 'Offers & Hired' && ['Offer Accepted', 'Selected', 'Hired'].includes(item.stage || item.status))
            ).length;
            return <button key={value} onClick={() => { setStageFilter(value); setPage(1); }}
              className={`border-b-2 px-3 py-2 text-sm font-medium ${stageFilter === value ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-900'}`}>
              {label} ({count})
            </button>;
          })}
        </div>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <Input label="Search candidates" value={applicantSearch} onChange={(event) => setApplicantSearch(event.target.value)}
            placeholder={`Search candidates in ${selectedVacancy.job_title || 'vacancy'}...`} containerClassName="w-full lg:max-w-md" />
          <div className="flex flex-wrap gap-2">
            <SelectField label="Sort" name="sort" value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="keyword_score_desc">Sort by: Keyword Match Score (High to Low)</option>
              <option value="keyword_score_asc">Sort by: Keyword Match Score (Low to High)</option>
            </SelectField>
            <Button variant="secondary" onClick={exportApplicants}>Export List</Button>
          </div>
        </div>
        {loading ? <Skeleton table /> : (
          <>
            <Table columns={applicantColumns} data={pagedApplicants} emptyTitle="No applicants found"
              emptyMessage="No applicants match the current vacancy, search, or stage filters." />
            {filteredApplicants.length > 0 && (
              <div className="flex flex-col gap-3 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                <span>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredApplicants.length)} of {filteredApplicants.length} applicants</span>
                <div className="flex gap-1">
                  <Button size="sm" variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Prev</Button>
                  {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
                    <Button key={number} size="sm" variant={page === number ? 'primary' : 'secondary'} onClick={() => setPage(number)}>{number}</Button>
                  ))}
                  <Button size="sm" variant="secondary" disabled={page === pageCount} onClick={() => setPage(page + 1)}>Next</Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Recruitment Management"
        description="Coordinate vacancies, applicants, interviews, offers, and employee handoffs."
        actions={<Button onClick={() => openVacancyModal()}>+ Post New Vacancy</Button>}
      />
      {error && <ErrorMessage message={error} onRetry={loadOverview} />}
      {modalError && <ErrorMessage message={modalError} />}
      {loading ? <Skeleton /> : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Card title="Open Vacancies"><p className="text-2xl font-bold text-slate-900">{vacancies.filter((item) => item.status === 'Active').length}</p></Card>
          <Card title="Total Applicants"><p className="text-2xl font-bold text-slate-900">{totalApplicants}</p></Card>
          <Card title="Interviews This Week"><p className="text-2xl font-bold text-slate-900">{interviewWeek}</p></Card>
          <Card title="Offers & Hired"><p className="text-2xl font-bold text-slate-900">{hiredOffers}</p></Card>
        </div>
      )}
      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        {[['overview', 'Overview & Vacancies'], ['interviews', 'Interviews'], ['offers', 'Offers & Handoff']].map(([value, label]) => (
          <button key={value} onClick={() => setTab(value)}
            className={`border-b-2 px-4 py-2 text-sm font-medium ${tab === value ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-900'}`}>{label}</button>
        ))}
      </div>
      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Input label="Search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search vacancies..." />
            <OptionDropdown label="Department" name="department" value={departmentFilter}
              onChange={(event) => setDepartmentFilter(event.target.value)}
              options={departmentOptions} loading={optionLoading.departments} error={optionErrors.departments}
              emptyMessage="No departments available." />
            <OptionDropdown label="Status" name="status" value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              options={statusOptions} loading={false} error="" emptyMessage="No statuses available." />
          </div>
          {loading ? <Skeleton grid /> : filteredVacancies.length ? renderVacancyGrid() : (
            <EmptyState title="No vacancies found" description="No vacancies match the current filters or API results." action={<Button onClick={() => openVacancyModal()}>Post New Vacancy</Button>} />
          )}
        </>
      )}
      {tab === 'interviews' && (
        <Card title="Scheduled Interviews" action={<Button onClick={() => {
          setInterviewForm(EMPTY_INTERVIEW);
          setSelectedApplicant(null);
          setActiveView('schedule-interview');
        }}>Schedule Interview</Button>}>
          {loading ? <Skeleton table /> : <Table columns={interviewColumns} data={interviews} emptyTitle="No interviews scheduled"
            emptyMessage="Scheduled interviews will appear here." />}
        </Card>
      )}
      {tab === 'offers' && (
        <Card title="Offers & Handoff">
          {loading ? <Skeleton table /> : <Table columns={offerColumns} data={offers} emptyTitle="No offers found"
            emptyMessage="Generated offers will appear here." />}
        </Card>
      )}

      <Modal isOpen={keywordModal} onClose={() => setKeywordModal(false)} title="Edit Automated Shortlisting Keywords"
        footer={<><Button variant="secondary" onClick={() => setKeywordModal(false)}>Cancel</Button><Button disabled={actionBusy} onClick={saveKeywords}>Save Keywords</Button></>}
      >
        {modalError && <div className="mb-4"><ErrorMessage message={modalError} /></div>}
        <Input label="Keywords (comma-separated)" value={keywords} onChange={(e) => setKeywords(e.target.value)} />
      </Modal>
    </div>
  );
}

export function RecruitmentPage() {
  const currentUser = readCurrentUser();
  if (normalizeRole(currentUser?.role) === ROLES.MANAGER) {
    return <ManagerInterviewsView />;
  }
  return <HrRecruitmentPage />;
}
