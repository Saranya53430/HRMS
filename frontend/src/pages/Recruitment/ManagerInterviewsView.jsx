import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Lock,
  MapPin,
  Phone,
  Search,
  UserX,
  Video,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorMessage,
  Input,
  LoadingState,
  Modal,
  PageHeader,
  Table,
} from '../../components/common';
import { recruitmentService } from '../../services/recruitmentService';

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'needs-review', label: 'Needs Review' },
  { id: 'completed', label: 'Completed' },
];

const RECOMMENDATIONS = ['Strong Hire', 'Hire', 'Hold', 'Reject'];
const HR_LOCKED_STAGES = new Set(['hired', 'offer sent', 'rejected']);
const COMPLETED_STATUSES = new Set([
  'completed',
  'no-show',
  'no show',
  'selected',
  'rejected',
  'hired',
  'offer sent',
]);

const EMPTY_REVIEW = {
  score: '',
  recommendation: '',
  feedback: '',
};

const unwrap = (response) => response?.data ?? response ?? [];
const normalizeList = (response) => {
  const value = unwrap(response);
  return Array.isArray(value)
    ? value
    : value?.items || value?.results || value?.interviews || value?.applicants || value?.vacancies || value?.offers || value?.managers || [];
};
const errorMessage = (error) => error?.message || 'Unable to complete the request.';

const readCurrentUser = () => {
  try {
    const raw = localStorage.getItem('hrms_placeholder_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const formatDate = (value) => {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleDateString();
};

const formatDateTime = (value) => {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? String(value)
    : parsed.toLocaleString([], {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
};

const getScheduledDate = (interview) => {
  if (!interview?.interview_date) return null;
  const timePart = interview.interview_time || '00:00';
  const parsed = new Date(`${interview.interview_date}T${timePart}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const isPastDue = (interview) => {
  const scheduled = getScheduledDate(interview);
  return Boolean(scheduled && scheduled.getTime() < Date.now());
};

const isNewInterview = (interview) => {
  if (interview?.is_new) return true;
  if (!interview?.assigned_at) return false;
  const assigned = new Date(interview.assigned_at);
  if (Number.isNaN(assigned.getTime())) return false;
  const fortyEightHoursMs = 48 * 60 * 60 * 1000;
  return Date.now() - assigned.getTime() <= fortyEightHoursMs;
};

const isNoShow = (interview) => {
  const reviewStatus = String(interview?.review_status || '').toLowerCase();
  const status = String(interview?.status || '').toLowerCase();
  const outcome = String(interview?.outcome || '').toLowerCase();
  return (
    reviewStatus === 'no-show' ||
    status === 'no-show' ||
    status === 'no show' ||
    outcome === 'no-show'
  );
};

const isDraftSaved = (interview) =>
  String(interview?.review_status || '').toLowerCase() === 'draft';

const classifyInterview = (interview) => {
  const reviewStatus = String(interview?.review_status || '').toLowerCase();
  const status = String(interview?.status || '').toLowerCase();

  if (
    reviewStatus === 'completed' ||
    isNoShow(interview) ||
    COMPLETED_STATUSES.has(status)
  ) {
    return 'completed';
  }

  if (isDraftSaved(interview) || isPastDue(interview)) {
    return 'needs-review';
  }

  return 'upcoming';
};

const isLockedByHr = (interview, applicant, offersByApplicant) => {
  const applicantStage = String(applicant?.stage || '').toLowerCase();
  const interviewStatus = String(interview?.status || '').toLowerCase();
  if (HR_LOCKED_STAGES.has(applicantStage) || HR_LOCKED_STAGES.has(interviewStatus)) {
    return true;
  }
  const offer = offersByApplicant.get(interview?.applicant_id);
  const offerStatus = String(offer?.status || '').toLowerCase();
  return offerStatus === 'sent' || offerStatus === 'hired';
};

const recommendationTone = (value) => {
  const normalized = String(value || '').toLowerCase();
  if (normalized === 'strong hire') return 'emerald';
  if (normalized === 'hire') return 'sky';
  if (normalized === 'hold') return 'amber';
  if (normalized === 'reject') return 'rose';
  return 'neutral';
};

const inferPlatform = (interview) => {
  if (interview?.platform) return interview.platform;
  const link = String(interview?.meeting_link || '').toLowerCase();
  if (link.includes('meet.google')) return 'Google Meet';
  if (link.includes('zoom')) return 'Zoom';
  if (link.includes('teams.microsoft') || link.includes('teams.live')) return 'Microsoft Teams';
  return 'Video Call';
};

const modeTone = (mode) => {
  const normalized = String(mode || '').toLowerCase();
  if (normalized === 'online') return 'sky';
  if (normalized === 'in-person') return 'indigo';
  if (normalized === 'phone') return 'amber';
  return 'neutral';
};

function ModeDetails({ interview, applicant }) {
  const mode = String(interview?.mode || '').toLowerCase();

  if (mode === 'online') {
    return (
      <div className="space-y-1">
        <Badge tone={modeTone(interview.mode)} className="gap-1">
          <Video className="h-3 w-3" aria-hidden="true" />
          Online
        </Badge>
        <div className="flex items-center gap-1.5 text-xs text-slate-600">
          <span>{inferPlatform(interview)}</span>
          {interview?.meeting_link && (
            <a
              href={interview.meeting_link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
            >
              Join Meeting
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'in-person') {
    return (
      <div className="space-y-1">
        <Badge tone={modeTone(interview.mode)} className="gap-1">
          <MapPin className="h-3 w-3" aria-hidden="true" />
          In-Person
        </Badge>
        <p className="text-xs text-slate-600">{interview?.location || 'Office location pending'}</p>
      </div>
    );
  }

  if (mode === 'phone') {
    return (
      <div className="space-y-1">
        <Badge tone={modeTone(interview.mode)} className="gap-1">
          <Phone className="h-3 w-3" aria-hidden="true" />
          Phone
        </Badge>
        <p className="text-xs text-slate-600">{applicant?.phone || interview?.phone || '—'}</p>
      </div>
    );
  }

  return <Badge tone="neutral">{interview?.mode || '—'}</Badge>;
}

/**
 * Manager workspace for viewing assigned interviews, inspecting candidate resumes,
 * saving draft reviews, submitting feedback/scores, and tracking vacancy rankings.
 */
export function ManagerInterviewsView() {
  const [activeTab, setActiveTab] = useState('upcoming');
  const [interviews, setInterviews] = useState([]);
  const [vacancies, setVacancies] = useState([]);
  const [applicantsById, setApplicantsById] = useState(new Map());
  const [offersByApplicant, setOffersByApplicant] = useState(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [vacancyFilter, setVacancyFilter] = useState('');

  const [detailsItem, setDetailsItem] = useState(null);
  const [reviewItem, setReviewItem] = useState(null);
  const [reviewReadOnly, setReviewReadOnly] = useState(false);
  const [reviewForm, setReviewForm] = useState(EMPTY_REVIEW);
  const [reviewError, setReviewError] = useState('');
  const [noShowItem, setNoShowItem] = useState(null);
  const [busy, setBusy] = useState(false);
  const [resumeBusy, setResumeBusy] = useState(false);
  const [resumeError, setResumeError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const currentUser = readCurrentUser();
      const [vacanciesRes, interviewsRes, managersRes, offersRes] = await Promise.all([
        recruitmentService.listVacancies(),
        recruitmentService.listInterviews(),
        recruitmentService.listManagers(),
        recruitmentService.listOffers(),
      ]);

      const nextVacancies = normalizeList(vacanciesRes);
      const allInterviews = normalizeList(interviewsRes);
      const managers = normalizeList(managersRes);
      const offers = normalizeList(offersRes);

      const applicantLists = await Promise.all(
        nextVacancies.map((vacancy) => recruitmentService.listApplicants(vacancy.id))
      );
      const nextApplicantsById = new Map();
      applicantLists.flatMap(normalizeList).forEach((applicant) => {
        if (applicant?.id) nextApplicantsById.set(applicant.id, applicant);
      });

      const nextOffersByApplicant = new Map();
      offers.forEach((offer) => {
        if (offer?.applicant_id) nextOffersByApplicant.set(offer.applicant_id, offer);
      });

      // Match logged-in user against managers list; fallback to all manager-assigned interviews for generic demo logins.
      const matchedManager = managers.find((manager) => {
        const userId = String(currentUser?.id || currentUser?.employee_id || '').toLowerCase();
        const userEmail = String(currentUser?.email || '').toLowerCase();
        return (
          (userId && String(manager?.id || '').toLowerCase() === userId) ||
          (userEmail && String(manager?.email || '').toLowerCase() === userEmail)
        );
      });

      const scopedInterviews = matchedManager
        ? allInterviews.filter((item) => item.manager_id === matchedManager.id)
        : allInterviews;

      setVacancies(nextVacancies);
      setInterviews(scopedInterviews);
      setApplicantsById(nextApplicantsById);
      setOffersByApplicant(nextOffersByApplicant);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const vacancyMap = useMemo(() => {
    const map = new Map();
    vacancies.forEach((vacancy) => {
      if (vacancy?.id) map.set(vacancy.id, vacancy);
    });
    return map;
  }, [vacancies]);

  // Auto-calculate rank within each vacancy across all scored completed interviews.
  const rankByInterviewId = useMemo(() => {
    const groups = new Map();
    interviews.forEach((interview) => {
      if (classifyInterview(interview) !== 'completed' || isNoShow(interview)) return;
      const numericScore = Number(interview.score);
      if (interview.score === '' || interview.score === null || interview.score === undefined || Number.isNaN(numericScore)) {
        return;
      }
      const key = interview.vacancy_id || 'unknown';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ id: interview.id, score: numericScore });
    });

    const ranks = new Map();
    groups.forEach((entries) => {
      const sorted = [...entries].sort((a, b) => b.score - a.score);
      sorted.forEach((entry, index) => {
        if (index > 0 && sorted[index - 1].score === entry.score) {
          ranks.set(entry.id, ranks.get(sorted[index - 1].id));
        } else {
          ranks.set(entry.id, index + 1);
        }
      });
    });

    return ranks;
  }, [interviews]);

  const enrichedInterviews = useMemo(
    () =>
      interviews.map((interview) => {
        const applicant = applicantsById.get(interview.applicant_id) || null;
        const vacancy = vacancyMap.get(interview.vacancy_id) || null;
        const bucket = classifyInterview(interview);
        const locked = isLockedByHr(interview, applicant, offersByApplicant);
        return {
          ...interview,
          _applicant: applicant,
          _vacancy: vacancy,
          _bucket: bucket,
          _locked: locked,
          _rank: rankByInterviewId.get(interview.id) || null,
          _candidateName:
            interview.candidate_name || applicant?.full_name || applicant?.name || '—',
          _jobTitle: interview.job_title || vacancy?.job_title || '—',
        };
      }),
    [interviews, applicantsById, vacancyMap, offersByApplicant, rankByInterviewId]
  );

  const vacancyFilterOptions = useMemo(() => {
    const unique = new Map();
    enrichedInterviews.forEach((item) => {
      if (item.vacancy_id && !unique.has(item.vacancy_id)) {
        unique.set(item.vacancy_id, item._jobTitle);
      }
    });
    return [...unique.entries()].map(([id, label]) => ({ id, label }));
  }, [enrichedInterviews]);

  const filteredByControls = useMemo(() => {
    const query = search.trim().toLowerCase();
    return enrichedInterviews.filter((item) => {
      if (vacancyFilter && item.vacancy_id !== vacancyFilter) return false;
      if (query && !item._candidateName.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [enrichedInterviews, search, vacancyFilter]);

  const tabCounts = useMemo(
    () => ({
      upcoming: filteredByControls.filter((item) => item._bucket === 'upcoming').length,
      'needs-review': filteredByControls.filter((item) => item._bucket === 'needs-review').length,
      completed: filteredByControls.filter((item) => item._bucket === 'completed').length,
    }),
    [filteredByControls]
  );

  const activeRows = useMemo(
    () => filteredByControls.filter((item) => item._bucket === activeTab),
    [filteredByControls, activeTab]
  );

  const openDetailsModal = (item) => {
    setResumeError('');
    setDetailsItem(item);
  };

  const openReviewModal = (item, readOnly = false) => {
    setReviewError('');
    setReviewReadOnly(readOnly);
    setReviewItem(item);
    setReviewForm({
      score:
        item.score === null || item.score === undefined ? '' : String(item.score),
      recommendation: item.recommendation || '',
      feedback: item.feedback || '',
    });
  };

  const handleViewResume = async (applicant) => {
    if (!applicant?.id) return;
    setResumeBusy(true);
    setResumeError('');
    try {
      const response = await recruitmentService.viewApplicantResume(applicant.id);
      const value = unwrap(response);
      const url = typeof value === 'string' ? value : value?.url || value?.resume_url;
      if (!url) throw new Error('Resume URL is unavailable for this candidate.');
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (requestError) {
      setResumeError(errorMessage(requestError));
    } finally {
      setResumeBusy(false);
    }
  };

  const saveReview = async (mode) => {
    if (!reviewItem) return;
    setReviewError('');

    const isDraft = mode === 'draft';
    const hasScore = reviewForm.score !== '';
    const numericScore = hasScore ? Number(reviewForm.score) : null;

    if (hasScore && (Number.isNaN(numericScore) || numericScore < 0 || numericScore > 10)) {
      setReviewError('Score must be between 0 and 10.');
      return;
    }

    if (!isDraft) {
      if (!hasScore) {
        setReviewError('Please enter a score between 0 and 10 before submitting.');
        return;
      }
      if (!reviewForm.recommendation) {
        setReviewError('Please select a recommendation before submitting.');
        return;
      }
      if (!reviewForm.feedback.trim()) {
        setReviewError('Please provide feedback notes before submitting.');
        return;
      }
    }

    setBusy(true);
    try {
      const timestamp = new Date().toISOString();
      const payload = isDraft
        ? {
            score: numericScore,
            recommendation: reviewForm.recommendation,
            feedback: reviewForm.feedback.trim(),
            review_status: 'Draft',
            status: 'Scheduled',
            updated_at: timestamp,
          }
        : {
            score: numericScore,
            recommendation: reviewForm.recommendation,
            feedback: reviewForm.feedback.trim(),
            review_status: 'Completed',
            outcome: reviewForm.recommendation,
            status: 'Completed',
            updated_at: timestamp,
          };

      await recruitmentService.logInterviewFeedback(reviewItem.id, payload);
      setReviewItem(null);
      setActiveTab(isDraft ? 'needs-review' : 'completed');
      await loadData();
    } catch (requestError) {
      setReviewError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const confirmNoShow = async () => {
    if (!noShowItem) return;
    setBusy(true);
    setError('');
    try {
      await recruitmentService.logInterviewFeedback(noShowItem.id, {
        score: null,
        recommendation: '',
        feedback: noShowItem.feedback || 'Candidate marked as No-Show.',
        review_status: 'No-Show',
        outcome: 'No-Show',
        status: 'No-Show',
        updated_at: new Date().toISOString(),
      });
      setNoShowItem(null);
      setActiveTab('completed');
      await loadData();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const upcomingColumns = [
    {
      key: 'candidate',
      header: 'Candidate',
      render: (row) => (
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-900">{row._candidateName}</span>
            {isNewInterview(row) && <Badge tone="indigo">New</Badge>}
          </div>
          <p className="text-xs text-slate-500">{row._applicant?.email || '—'}</p>
        </div>
      ),
    },
    { key: 'vacancy', header: 'Vacancy', render: (row) => <span>{row._jobTitle}</span> },
    {
      key: 'schedule',
      header: 'Date & Time',
      render: (row) => (
        <div className="space-y-0.5 text-xs">
          <p className="flex items-center gap-1.5 font-medium text-slate-800">
            <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {formatDate(row.interview_date)}
          </p>
          <p className="flex items-center gap-1.5 text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {row.interview_time || '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'mode',
      header: 'Mode & Details',
      render: (row) => <ModeDetails interview={row} applicant={row._applicant} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => openDetailsModal(row)}>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            View Details
          </Button>
          <Button size="sm" onClick={() => openReviewModal(row, false)}>
            Give Review
          </Button>
        </div>
      ),
    },
  ];

  const needsReviewColumns = [
    {
      key: 'candidate',
      header: 'Candidate',
      render: (row) => (
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-900">{row._candidateName}</span>
            {isDraftSaved(row) ? (
              <Badge tone="amber">Draft Saved</Badge>
            ) : (
              <Badge tone="rose">Past Due</Badge>
            )}
          </div>
          <p className="text-xs text-slate-500">{row._applicant?.email || '—'}</p>
        </div>
      ),
    },
    { key: 'vacancy', header: 'Vacancy', render: (row) => <span>{row._jobTitle}</span> },
    {
      key: 'schedule',
      header: 'Date & Time',
      render: (row) => (
        <div className="space-y-0.5 text-xs">
          <p className="flex items-center gap-1.5 font-medium text-slate-800">
            <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {formatDate(row.interview_date)}
          </p>
          <p className="flex items-center gap-1.5 text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {row.interview_time || '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'mode',
      header: 'Mode & Details',
      render: (row) => <ModeDetails interview={row} applicant={row._applicant} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" onClick={() => openReviewModal(row, false)}>
            {isDraftSaved(row) ? 'Resume Draft' : 'Give Review'}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => openDetailsModal(row)}>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            View Details
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setNoShowItem(row)}>
            <UserX className="h-3.5 w-3.5" aria-hidden="true" />
            Mark No-Show
          </Button>
        </div>
      ),
    },
  ];

  const completedColumns = [
    {
      key: 'candidate',
      header: 'Candidate',
      render: (row) => (
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-900">{row._candidateName}</span>
            {row._locked && (
              <Badge tone="neutral" className="gap-1">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Locked by HR
              </Badge>
            )}
          </div>
          <p className="text-xs text-slate-500">{row._applicant?.email || '—'}</p>
        </div>
      ),
    },
    { key: 'vacancy', header: 'Vacancy', render: (row) => <span>{row._jobTitle}</span> },
    {
      key: 'score',
      header: 'Score',
      render: (row) =>
        isNoShow(row) || row.score === null || row.score === undefined || row.score === '' ? (
          <span className="text-slate-400">—</span>
        ) : (
          <span className="font-semibold text-slate-900">{Number(row.score).toFixed(1)} / 10</span>
        ),
    },
    {
      key: 'rank',
      header: 'Rank',
      render: (row) =>
        row._rank ? (
          <Badge tone={row._rank === 1 ? 'emerald' : 'indigo'}>#{row._rank}</Badge>
        ) : (
          <span className="text-slate-400">—</span>
        ),
    },
    {
      key: 'recommendation',
      header: 'Recommendation',
      render: (row) =>
        isNoShow(row) ? (
          <Badge tone="neutral">No-Show</Badge>
        ) : (
          <Badge tone={recommendationTone(row.recommendation || row.outcome)}>
            {row.recommendation || row.outcome || 'Completed'}
          </Badge>
        ),
    },
    {
      key: 'updated_at',
      header: 'Last Updated',
      render: (row) => (
        <span className="text-xs text-slate-500">{formatDateTime(row.updated_at)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => openDetailsModal(row)}>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            View Details
          </Button>
          {row._locked || isNoShow(row) ? (
            <Button size="sm" variant="secondary" onClick={() => openReviewModal(row, true)}>
              View Feedback
            </Button>
          ) : (
            <Button size="sm" onClick={() => openReviewModal(row, false)}>
              Edit Review
            </Button>
          )}
        </div>
      ),
    },
  ];

  const columnsByTab = {
    upcoming: upcomingColumns,
    'needs-review': needsReviewColumns,
    completed: completedColumns,
  };

  const emptyStateByTab = {
    upcoming: {
      title: 'No upcoming interviews',
      message: 'Newly assigned future interviews matching your filters will appear here.',
    },
    'needs-review': {
      title: 'No interviews awaiting review',
      message: 'Past-due interviews and saved review drafts will appear here.',
    },
    completed: {
      title: 'No completed interviews yet',
      message: 'Submitted reviews and no-show entries will appear here with rankings.',
    },
  };

  const detailsApplicant = detailsItem?._applicant || null;
  const detailsVacancy = detailsItem?._vacancy || null;
  const detailsResumeUrl = detailsApplicant?.resume_url || detailsItem?.resume_url || '';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assigned Interviews"
        description="Review assigned candidates, inspect resumes, and submit interview feedback and scores."
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Assigned Interviews' }]}
      />

      {error && <ErrorMessage message={error} onRetry={loadData} />}

      {/* Search & Vacancy Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Input
          label="Search Candidate"
          name="candidate_search"
          icon={Search}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by candidate name..."
          containerClassName="w-full sm:max-w-xs"
        />
        <div className="space-y-1.5 sm:min-w-60">
          <label htmlFor="vacancy_filter" className="block text-sm font-medium text-slate-700">
            Vacancy
          </label>
          <select
            id="vacancy_filter"
            value={vacancyFilter}
            onChange={(event) => setVacancyFilter(event.target.value)}
            className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Vacancies</option>
            {vacancyFilterOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200" role="tablist" aria-label="Interview Status Tabs">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'border-indigo-600 text-indigo-700'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab.label} ({tabCounts[tab.id]})
            </button>
          );
        })}
      </div>

      {/* Active Tab Table */}
      <Card>
        {loading ? (
          <LoadingState message="Loading assigned interviews..." />
        ) : (
          <Table
            columns={columnsByTab[activeTab]}
            data={activeRows}
            emptyTitle={emptyStateByTab[activeTab].title}
            emptyMessage={emptyStateByTab[activeTab].message}
          />
        )}
      </Card>

      {/* Candidate Details & Resume Modal */}
      <Modal
        isOpen={Boolean(detailsItem)}
        onClose={() => setDetailsItem(null)}
        title={detailsItem?._candidateName || 'Candidate Details'}
        subtitle={detailsItem?._jobTitle || 'Assigned Interview'}
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button variant="secondary" onClick={() => setDetailsItem(null)}>
              Close
            </Button>
            {detailsItem && !detailsItem._locked && !isNoShow(detailsItem) && (
              <Button
                onClick={() => {
                  const target = detailsItem;
                  setDetailsItem(null);
                  openReviewModal(target, false);
                }}
              >
                {detailsItem._bucket === 'completed'
                  ? 'Edit Review'
                  : isDraftSaved(detailsItem)
                    ? 'Resume Draft'
                    : 'Give Review'}
              </Button>
            )}
          </div>
        }
      >
        {detailsItem && (
          <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1 text-sm">
            {/* Candidate Information */}
            <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-slate-500">Email</p>
                <p className="mt-0.5 text-slate-900">{detailsApplicant?.email || '—'}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Phone</p>
                <p className="mt-0.5 text-slate-900">
                  {detailsApplicant?.phone || detailsItem?.phone || '—'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Applied Role / Vacancy</p>
                <p className="mt-0.5 text-slate-900">{detailsItem._jobTitle}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Current Stage</p>
                <div className="mt-0.5">
                  <Badge tone="sky">{detailsApplicant?.stage || detailsItem.status || 'Scheduled'}</Badge>
                </div>
              </div>
            </div>

            {/* Interview Schedule & Mode */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Interview Schedule & Mode
              </h4>
              <div className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3.5 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1 text-xs">
                  <p className="flex items-center gap-1.5 font-medium text-slate-800">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {formatDate(detailsItem.interview_date)}
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {detailsItem.interview_time || '—'}
                  </p>
                </div>
                <ModeDetails interview={detailsItem} applicant={detailsApplicant} />
              </div>
            </div>

            {/* Skills & Experience Summary */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Skills & Experience Summary
              </h4>
              <div className="space-y-2 rounded-lg border border-slate-200 p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  {Array.isArray(detailsApplicant?.matched_keywords) &&
                  detailsApplicant.matched_keywords.length > 0 ? (
                    detailsApplicant.matched_keywords.map((keyword) => (
                      <Badge key={keyword} tone="indigo">
                        {keyword}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">No skills summary recorded.</span>
                  )}
                  {detailsApplicant?.keyword_score != null && (
                    <Badge tone={detailsApplicant.keyword_score >= 70 ? 'emerald' : 'amber'}>
                      {detailsApplicant.keyword_score}% match
                    </Badge>
                  )}
                </div>
                {detailsVacancy?.experience_required && (
                  <p className="text-xs text-slate-600">
                    Role experience requirement: <span className="font-medium text-slate-800">{detailsVacancy.experience_required}</span>
                  </p>
                )}
              </div>
            </div>

            {/* HR Notes / Shortlisting Remarks */}
            {(detailsItem.notes || detailsApplicant?.notes || detailsApplicant?.hr_notes) && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  HR Notes & Shortlisting Remarks
                </h4>
                <p className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                  {detailsItem.notes || detailsApplicant?.hr_notes || detailsApplicant?.notes}
                </p>
              </div>
            )}

            {/* Resume Section */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Resume
              </h4>
              {resumeError && <ErrorMessage message={resumeError} />}
              {detailsResumeUrl ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3.5">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <FileText className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span className="truncate font-medium">
                      {detailsResumeUrl.split('/').pop() || 'Candidate Resume'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={resumeBusy}
                      onClick={() => handleViewResume(detailsApplicant || { id: detailsItem.applicant_id })}
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      {resumeBusy ? 'Opening...' : 'View Resume'}
                    </Button>
                    <a
                      href={detailsResumeUrl}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download Resume
                    </a>
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={FileText}
                  title="No resume attached"
                  description="No resume file attached for this candidate."
                />
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Review / Feedback Modal */}
      <Modal
        isOpen={Boolean(reviewItem)}
        onClose={() => setReviewItem(null)}
        title={
          reviewReadOnly
            ? 'Interview Feedback'
            : reviewItem?._bucket === 'completed'
              ? 'Edit Interview Review'
              : 'Give Interview Review'
        }
        subtitle={
          reviewItem ? `${reviewItem._candidateName} — ${reviewItem._jobTitle}` : undefined
        }
        footer={
          reviewReadOnly ? (
            <Button variant="secondary" onClick={() => setReviewItem(null)}>
              Close
            </Button>
          ) : (
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={() => setReviewItem(null)} disabled={busy}>
                Cancel
              </Button>
              {reviewItem?._bucket !== 'completed' && (
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => saveReview('draft')}
                >
                  Save Draft
                </Button>
              )}
              <Button disabled={busy} onClick={() => saveReview('submit')}>
                {busy
                  ? 'Saving...'
                  : reviewItem?._bucket === 'completed'
                    ? 'Update Review'
                    : 'Submit Review'}
              </Button>
            </div>
          )
        }
      >
        {reviewItem && (
          <div className="space-y-4">
            {reviewItem._locked && (
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                <span>HR has finalized this candidate. Feedback is read-only.</span>
                <Badge tone="neutral" className="gap-1">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Locked by HR
                </Badge>
              </div>
            )}

            {isDraftSaved(reviewItem) && !reviewReadOnly && (
              <Badge tone="amber">Draft Saved</Badge>
            )}

            {reviewError && <ErrorMessage message={reviewError} />}

            <Input
              label="Score / Mark (0–10)"
              name="review_score"
              type="number"
              min="0"
              max="10"
              step="0.5"
              value={reviewForm.score}
              onChange={(event) =>
                setReviewForm((current) => ({ ...current, score: event.target.value }))
              }
              placeholder="e.g. 8.5"
              disabled={reviewReadOnly}
            />

            <div className="space-y-1.5">
              <label
                htmlFor="review_recommendation"
                className="block text-sm font-medium text-slate-700"
              >
                Recommendation
              </label>
              <select
                id="review_recommendation"
                value={reviewForm.recommendation}
                onChange={(event) =>
                  setReviewForm((current) => ({
                    ...current,
                    recommendation: event.target.value,
                  }))
                }
                disabled={reviewReadOnly}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
              >
                <option value="">Select recommendation</option>
                {RECOMMENDATIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="review_feedback"
                className="block text-sm font-medium text-slate-700"
              >
                Feedback / Notes
              </label>
              <textarea
                id="review_feedback"
                value={reviewForm.feedback}
                onChange={(event) =>
                  setReviewForm((current) => ({ ...current, feedback: event.target.value }))
                }
                disabled={reviewReadOnly}
                placeholder="Summarize technical strengths, communication, and hiring concerns..."
                className="block min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
              />
            </div>

            {reviewItem.updated_at && (
              <p className="text-xs text-slate-500">
                Last updated: {formatDateTime(reviewItem.updated_at)}
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* No-Show Confirmation Modal */}
      <Modal
        isOpen={Boolean(noShowItem)}
        onClose={() => setNoShowItem(null)}
        title="Mark Candidate as No-Show"
        subtitle={
          noShowItem ? `${noShowItem._candidateName} — ${noShowItem._jobTitle}` : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setNoShowItem(null)} disabled={busy}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmNoShow} disabled={busy}>
              {busy ? 'Saving...' : 'Confirm No-Show'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          This will move the interview to <span className="font-medium text-slate-900">Completed</span> with a{' '}
          <Badge tone="neutral">No-Show</Badge> badge. No score or rank will be assigned.
        </p>
      </Modal>
    </div>
  );
}
