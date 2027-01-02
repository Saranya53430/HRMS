/**
 * Pure calculation, validation, and export utilities for the Admin Performance Management dashboard.
 */

export const SUBMITTED_STATUSES = ['Submitted', 'Completed'];
export const PENDING_STATUSES = ['Pending', 'Awaiting Manager'];

/**
 * Determines project status based on due date and completion progress.
 * - Delayed: Due date has passed and project is not completed (progress < 100).
 * - At Risk: Due within the next 7 days and progress is below 80%.
 * - On Track: Does not meet the above conditions.
 */
export function getProjectStatus(project, referenceDate = new Date()) {
  const progress = Number(project?.progress ?? 0);
  if (progress >= 100) {
    return 'On Track';
  }

  const due = new Date(`${project.dueDate}T23:59:59`);
  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);

  if (Number.isNaN(due.getTime())) {
    return 'On Track';
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const daysRemaining = Math.ceil((due.getTime() - today.getTime()) / msPerDay);

  if (due.getTime() < today.getTime()) {
    return 'Delayed';
  }

  if (daysRemaining >= 0 && daysRemaining <= 7 && progress < 80) {
    return 'At Risk';
  }

  return 'On Track';
}

/**
 * Checks whether a review counts as submitted.
 */
export function isReviewSubmitted(review) {
  return SUBMITTED_STATUSES.includes(review?.status);
}

/**
 * Calculates rating distribution using submitted reviews with numeric ratings only.
 */
export function calculateRatingDistribution(reviews = []) {
  const submitted = reviews.filter(
    (r) => isReviewSubmitted(r) && typeof r.rating === 'number' && !Number.isNaN(r.rating)
  );

  const buckets = [
    { key: 'high', label: '4.5 to 5.0', count: 0, color: 'bg-green-500' },
    { key: 'good', label: '3.5 to below 4.5', count: 0, color: 'bg-blue-500' },
    { key: 'average', label: '2.5 to below 3.5', count: 0, color: 'bg-amber-500' },
    { key: 'low', label: 'Below 2.5', count: 0, color: 'bg-red-500' },
  ];

  submitted.forEach((review) => {
    const rating = review.rating;
    if (rating >= 4.5 && rating <= 5.0) {
      buckets[0].count += 1;
    } else if (rating >= 3.5 && rating < 4.5) {
      buckets[1].count += 1;
    } else if (rating >= 2.5 && rating < 3.5) {
      buckets[2].count += 1;
    } else if (rating < 2.5) {
      buckets[3].count += 1;
    }
  });

  const total = submitted.length;
  return {
    total,
    buckets: buckets.map((bucket) => ({
      ...bucket,
      percentage: total > 0 ? Math.round((bucket.count / total) * 100) : 0,
    })),
  };
}

/**
 * Computes organisation-wide summary metrics from employees, reviews, cycles, and projects.
 */
export function computeOverviewMetrics({ employees = [], reviews = [], cycles = [], projects = [] }) {
  const activeEmployees = employees.filter((e) => e.active !== false);
  const activeCycle = cycles.find((c) => c.status === 'Active') || cycles[0] || null;

  const periodReviews = activeCycle
    ? reviews.filter((r) => r.periodId === activeCycle.id || r.period === activeCycle.name)
    : reviews;

  const submittedReviews = periodReviews.filter(
    (r) => isReviewSubmitted(r) && typeof r.rating === 'number' && !Number.isNaN(r.rating)
  );
  const completedReviews = periodReviews.filter((r) => r.status === 'Completed');

  const avgRating =
    submittedReviews.length > 0
      ? Number(
          (
            submittedReviews.reduce((sum, r) => sum + r.rating, 0) /
            submittedReviews.length
          ).toFixed(2)
        )
      : null;

  const taskCompletionRate =
    activeEmployees.length > 0
      ? Math.round(
          activeEmployees.reduce((sum, e) => sum + Number(e.completion ?? 0), 0) /
            activeEmployees.length
        )
      : 0;

  const totalExpectedReviews = activeEmployees.length;
  const completedCount = completedReviews.length;
  const submittedEmpIds = new Set(
    periodReviews.filter((r) => isReviewSubmitted(r)).map((r) => r.employeeId)
  );
  const pendingCount = activeEmployees.filter((e) => !submittedEmpIds.has(e.id)).length;
  const reviewCompletionPct =
    totalExpectedReviews > 0 ? Math.round((completedCount / totalExpectedReviews) * 100) : 0;

  const enrichedProjects = projects.map((p) => ({
    ...p,
    computedStatus: getProjectStatus(p),
  }));

  const onTrackProjects = enrichedProjects.filter((p) => p.computedStatus === 'On Track').length;
  const atRiskProjects = enrichedProjects.filter((p) => p.computedStatus === 'At Risk').length;
  const delayedProjects = enrichedProjects.filter((p) => p.computedStatus === 'Delayed').length;

  return {
    activeCycle,
    avgRating,
    submittedCount: submittedReviews.length,
    taskCompletionRate,
    totalExpectedReviews,
    completedCount,
    pendingCount,
    reviewCompletionPct,
    totalProjects: enrichedProjects.length,
    onTrackProjects,
    atRiskProjects,
    delayedProjects,
    enrichedProjects,
    periodReviews,
  };
}

/**
 * Computes department-wise performance metrics for a given review period (or 'All').
 */
export function computeDepartmentMetrics({
  departments = [],
  employees = [],
  reviews = [],
  periodFilter = 'All',
}) {
  const activeEmployees = employees.filter((e) => e.active !== false);

  return departments.map((dept) => {
    const deptEmployees = activeEmployees.filter((e) => e.department === dept.name);
    const deptReviews = reviews.filter(
      (r) =>
        r.department === dept.name &&
        (periodFilter === 'All' || r.period === periodFilter || String(r.periodId) === String(periodFilter))
    );

    const submittedWithRating = deptReviews.filter(
      (r) => isReviewSubmitted(r) && typeof r.rating === 'number' && !Number.isNaN(r.rating)
    );

    const avgRating =
      submittedWithRating.length > 0
        ? Number(
            (
              submittedWithRating.reduce((sum, r) => sum + r.rating, 0) /
              submittedWithRating.length
            ).toFixed(2)
          )
        : null;

    const taskCompletion =
      deptEmployees.length > 0
        ? Math.round(
            deptEmployees.reduce((sum, e) => sum + Number(e.completion ?? 0), 0) /
              deptEmployees.length
          )
        : 0;

    const completedReviews = deptReviews.filter((r) => r.status === 'Completed').length;
    const submittedEmpIds = new Set(
      deptReviews.filter((r) => isReviewSubmitted(r)).map((r) => r.employeeId)
    );
    const pendingReviews = deptEmployees.filter((e) => !submittedEmpIds.has(e.id)).length;

    return {
      ...dept,
      totalStaff: deptEmployees.length,
      avgRating,
      taskCompletion,
      completedReviews,
      pendingReviews,
      employees: deptEmployees,
      reviews: deptReviews,
    };
  });
}

/**
 * Validates review cycle creation fields and overlap rules.
 */
export function validateReviewCycle({ name, start, end, description }, existingCycles = []) {
  if (!name?.trim() || !start || !end || !description?.trim()) {
    return 'Please complete all required fields including description.';
  }

  if (end <= start) {
    return 'End date must be after start date.';
  }

  const overlaps = existingCycles.some((c) => start <= c.end && end >= c.start);
  if (overlaps) {
    return 'This review period overlaps with an existing review cycle.';
  }

  return null;
}

/**
 * Generates and downloads a CSV file from headers and row arrays.
 */
export function exportToCsv(filename, headers, rows) {
  const csvRows = [headers, ...rows];
  const csv = csvRows
    .map((row) =>
      row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')
    )
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Checks if a task is overdue (due date passed and not Completed).
 */
export function isTaskOverdue(task, referenceDate = new Date()) {
  if (!task || task.status === 'Completed' || !task.dueDate) {
    return false;
  }
  const due = new Date(`${task.dueDate}T23:59:59`);
  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);
  return !Number.isNaN(due.getTime()) && due.getTime() < today.getTime();
}

/**
 * Calculates whole days overdue (today - dueDate). Returns 0 if not overdue.
 */
export function getDaysOverdue(task, referenceDate = new Date()) {
  if (!isTaskOverdue(task, referenceDate)) {
    return 0;
  }
  const due = new Date(`${task.dueDate}T00:00:00`);
  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.max(1, Math.floor((today.getTime() - due.getTime()) / msPerDay));
}

/**
 * Maps task status to progress percentage when explicit progress is not set.
 */
export function getTaskProgress(task) {
  if (typeof task?.progress === 'number') {
    return task.progress;
  }
  switch (task?.status) {
    case 'Completed':
      return 100;
    case 'In Review':
      return 90;
    case 'In Progress':
      return 50;
    default:
      return 0;
  }
}

/**
 * Computes manager project progress from the average progress of its tasks.
 */
export function computeManagerProjects(projects = [], tasks = [], referenceDate = new Date()) {
  return projects.map((project) => {
    const projectTasks = tasks.filter((t) => t.projectId === project.id);
    const avgProgress =
      projectTasks.length > 0
        ? Math.round(
            projectTasks.reduce((sum, t) => sum + getTaskProgress(t), 0) / projectTasks.length
          )
        : 0;
    return {
      ...project,
      taskCount: projectTasks.length,
      completedTasks: projectTasks.filter((t) => t.status === 'Completed').length,
      progress: avgProgress,
      computedStatus: getProjectStatus({ ...project, progress: avgProgress }, referenceDate),
    };
  });
}

/**
 * Computes average rating across the 5 manager review categories (1-5).
 */
export function computeReviewAverage(ratings = {}) {
  const keys = ['qualityOfWork', 'productivity', 'communication', 'teamwork', 'timeManagement'];
  const values = keys.map((k) => Number(ratings[k])).filter((v) => v >= 1 && v <= 5);
  if (values.length !== keys.length) return null;
  return Number((values.reduce((sum, v) => sum + v, 0) / keys.length).toFixed(2));
}
