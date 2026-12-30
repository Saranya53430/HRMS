
import { useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  ClipboardCheck,
  FileBarChart,
  Star,
  ListTodo,
  FolderKanban,
  Plus,
  Download,
  Search,
  ChevronRight,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'cycles', label: 'Review Cycles', icon: CalendarDays },
  { id: 'reviews', label: 'Reviews', icon: ClipboardCheck },
  { id: 'reports', label: 'Reports', icon: FileBarChart },
];

const STATS = [
  { label: 'Average Performance Rating', value: '4.2 / 5', change: '+8.2%', icon: Star, color: 'text-amber-500', bg: 'bg-amber-50' },
  { label: 'Task Completion Rate', value: '86%', change: '+5.4%', icon: ListTodo, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'Reviews Completed', value: '124', change: '78% completed', icon: ClipboardCheck, color: 'text-green-600', bg: 'bg-green-50' },
  { label: 'Active Projects', value: '18', change: '3 at risk', icon: FolderKanban, color: 'text-purple-600', bg: 'bg-purple-50' },
];

const DEPARTMENTS = [
  { name: 'Engineering', employees: 42, rating: 4.5, completion: 92, reviews: 38 },
  { name: 'Human Resources', employees: 12, rating: 4.3, completion: 88, reviews: 10 },
  { name: 'Marketing', employees: 18, rating: 4.1, completion: 85, reviews: 15 },
  { name: 'Finance', employees: 15, rating: 4.0, completion: 82, reviews: 12 },
  { name: 'Sales', employees: 25, rating: 3.9, completion: 79, reviews: 19 },
];

const EMPLOYEES = [
  { name: 'Arun Kumar', id: 'EMP001', department: 'Engineering', rating: 4.8, completion: 95, status: 'Completed' },
  { name: 'Priya Nair', id: 'EMP002', department: 'Marketing', rating: 4.5, completion: 91, status: 'Completed' },
  { name: 'Rahul Menon', id: 'EMP003', department: 'Finance', rating: 3.9, completion: 78, status: 'Pending' },
  { name: 'Anjali S', id: 'EMP004', department: 'Engineering', rating: 4.6, completion: 89, status: 'Completed' },
  { name: 'Vishnu Raj', id: 'EMP005', department: 'Sales', rating: 3.7, completion: 72, status: 'Awaiting Manager' },
];

const INITIAL_CYCLES = [
  { id: 1, name: 'Annual Performance Review 2026', start: '2026-01-01', end: '2026-12-31', status: 'Active' },
  { id: 2, name: 'Mid-Year Review 2026', start: '2026-06-01', end: '2026-06-30', status: 'Closed' },
];

const INITIAL_REVIEWS = [
  { id: 1, employee: 'Arun Kumar', department: 'Engineering', manager: 'John Mathew', period: 'Annual 2026', status: 'Completed' },
  { id: 2, employee: 'Priya Nair', department: 'Marketing', manager: 'Anitha K', period: 'Annual 2026', status: 'Submitted' },
  { id: 3, employee: 'Rahul Menon', department: 'Finance', manager: 'David Thomas', period: 'Annual 2026', status: 'Pending' },
  { id: 4, employee: 'Vishnu Raj', department: 'Sales', manager: 'Sanjay P', period: 'Annual 2026', status: 'Awaiting Manager' },
];

const RATING_DATA = [
  { label: '4.5 – 5.0', count: 32, color: 'bg-green-500' },
  { label: '3.5 – 4.5', count: 48, color: 'bg-blue-500' },
  { label: '2.5 – 3.5', count: 25, color: 'bg-amber-500' },
  { label: 'Below 2.5', count: 8, color: 'bg-red-500' },
];

function ProgressBar({ value, color = 'bg-indigo-600' }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
      <div
        className={`h-full rounded-full ${color}`}
        style={{ width: `${Math.min(value, 100)}%` }}
      />
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Active: 'bg-green-50 text-green-700',
    Closed: 'bg-gray-100 text-gray-600',
    Completed: 'bg-green-50 text-green-700',
    Submitted: 'bg-blue-50 text-blue-700',
    Pending: 'bg-amber-50 text-amber-700',
    'Awaiting Manager': 'bg-purple-50 text-purple-700',
  };

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}

function SectionHeading({ title, description, action }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        <p className="mt-0.5 text-xs text-gray-500">{description}</p>
      </div>
      {action}
    </div>
  );
}

function EmployeeTable({ employees }) {
  if (!employees.length) {
    return <p className="py-6 text-center text-sm text-gray-500">No employee performance data available.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left text-sm">
        <thead>
          <tr className="border-b bg-gray-50 text-xs uppercase text-gray-500">
            <th className="px-3 py-2.5">Employee</th>
            <th className="px-3 py-2.5">Department</th>
            <th className="px-3 py-2.5">Rating</th>
            <th className="px-3 py-2.5">Task Completion</th>
            <th className="px-3 py-2.5">Review Status</th>
          </tr>
        </thead>
        <tbody>
          {employees.map(emp => (
            <tr key={emp.id} className="border-b last:border-0 hover:bg-gray-50">
              <td className="px-3 py-3">
                <p className="font-semibold text-gray-800">{emp.name}</p>
                <p className="text-xs text-gray-400">{emp.id}</p>
              </td>
              <td className="px-3 py-3 text-gray-600">{emp.department}</td>
              <td className="px-3 py-3 font-semibold">{emp.rating}/5</td>
              <td className="px-3 py-3">
                <div className="flex items-center gap-2">
                  <div className="w-20"><ProgressBar value={emp.completion} /></div>
                  <span>{emp.completion}%</span>
                </div>
              </td>
              <td className="px-3 py-3"><StatusBadge status={emp.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Overview({ departments, reviews }) {
  const completed = reviews.filter(r => r.status === 'Completed').length;
  const pending = reviews.filter(r => r.status === 'Pending' || r.status === 'Awaiting Manager').length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className={`rounded-lg p-2 ${stat.bg}`}>
                  <Icon size={19} className={stat.color} />
                </div>
                <span className="text-xs font-medium text-green-600">{stat.change}</span>
              </div>
              <p className="mt-3 text-xs text-gray-500">{stat.label}</p>
              <h3 className="mt-1 text-xl font-bold text-gray-900">{stat.value}</h3>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <SectionHeading title="Department Performance" description="Performance statistics by department" />
          <div className="space-y-4">
            {departments.map(dept => (
              <div key={dept.name}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium text-gray-700">{dept.name}</span>
                  <span className="font-semibold">{dept.rating}/5</span>
                </div>
                <ProgressBar value={dept.rating * 20} color="bg-indigo-500" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <SectionHeading title="Performance Rating Distribution" description="Employee ratings across the organisation" />
          <div className="space-y-4">
            {RATING_DATA.map(item => (
              <div key={item.label}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-gray-600">{item.label}</span>
                  <span className="font-semibold">{item.count} employees</span>
                </div>
                <ProgressBar value={(item.count / 113) * 100} color={item.color} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <SectionHeading title="Project Status Overview" description="Current project health" />
          {[
            { label: 'On Track', value: 12, color: 'bg-green-500' },
            { label: 'At Risk', value: 4, color: 'bg-amber-500' },
            { label: 'Delayed', value: 2, color: 'bg-red-500' },
          ].map(item => (
            <div key={item.label} className="mb-4">
              <div className="mb-1.5 flex justify-between text-sm">
                <span>{item.label}</span>
                <span className="font-semibold">{item.value} projects</span>
              </div>
              <ProgressBar value={(item.value / 18) * 100} color={item.color} />
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <SectionHeading title="Review Cycle Progress" description="Current review completion status" />
          <div className="mb-3 flex justify-between">
            <span className="text-sm text-gray-500">Completed reviews</span>
            <span className="text-xl font-bold">{completed}</span>
          </div>
          <ProgressBar value={(completed / Math.max(reviews.length, 1)) * 100} color="bg-green-500" />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-green-50 p-3">
              <p className="text-xs text-gray-500">Completed</p>
              <p className="text-lg font-bold text-green-700">{completed}</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-3">
              <p className="text-xs text-gray-500">Pending</p>
              <p className="text-lg font-bold text-amber-700">{pending}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <SectionHeading title="Employee Performance Overview" description="Recent employee performance information" />
        <EmployeeTable employees={EMPLOYEES} />
      </div>
    </div>
  );
}

function Departments({ departments }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState('All');

  const filtered = departments.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) &&
    (selected === 'All' || d.name === selected)
  );

  return (
    <div>
      <SectionHeading title="Department Performance" description="Monitor and compare performance across departments" />

      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={17} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search departments..."
            className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select value={selected} onChange={e => setSelected(e.target.value)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm">
          <option value="All">All Departments</option>
          {departments.map(d => <option key={d.name}>{d.name}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Employees</th>
              <th className="px-4 py-3">Avg. Rating</th>
              <th className="px-4 py-3">Task Completion</th>
              <th className="px-4 py-3">Reviews Completed</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(dept => (
              <tr key={dept.name} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-semibold">{dept.name}</td>
                <td className="px-4 py-3">{dept.employees}</td>
                <td className="px-4 py-3 font-semibold">{dept.rating}/5</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-20"><ProgressBar value={dept.completion} /></div>
                    {dept.completion}%
                  </div>
                </td>
                <td className="px-4 py-3">{dept.reviews}</td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan="5" className="p-6 text-center text-gray-500">No departments found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReviewCycles({ cycles, setCycles }) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [error, setError] = useState('');

  function createCycle(e) {
    e.preventDefault();
    setError('');

    if (!name.trim() || !start || !end) {
      setError('Please complete all fields.');
      return;
    }

    if (end <= start) {
      setError('End date must be after start date.');
      return;
    }

    const overlaps = cycles.some(c => start <= c.end && end >= c.start);

    if (overlaps) {
      setError('This review period overlaps with an existing cycle.');
      return;
    }

    setCycles([...cycles, {
      id: Date.now(),
      name: name.trim(),
      start,
      end,
      status: 'Active',
    }]);

    setName('');
    setStart('');
    setEnd('');
    setShowForm(false);
  }

  function toggleCycle(id) {
    setCycles(cycles.map(c =>
      c.id === id
        ? { ...c, status: c.status === 'Active' ? 'Closed' : 'Active' }
        : c
    ));
  }

  return (
    <div>
      <SectionHeading
        title="Performance Review Cycles"
        description="Create and manage organisation-wide review periods"
        action={
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700">
            <Plus size={16} /> Create Cycle
          </button>
        }
      />

      {showForm && (
        <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4">
          <div className="mb-3 flex justify-between">
            <h3 className="font-semibold">Create Review Cycle</h3>
            <button onClick={() => setShowForm(false)}><X size={18} /></button>
          </div>

          <form onSubmit={createCycle} className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input required value={name} onChange={e => setName(e.target.value)} placeholder="Review cycle name" className="rounded-lg border p-2.5 text-sm" />
            <input required type="date" value={start} onChange={e => setStart(e.target.value)} className="rounded-lg border p-2.5 text-sm" />
            <input required type="date" value={end} onChange={e => setEnd(e.target.value)} className="rounded-lg border p-2.5 text-sm" />

            {error && <p className="text-sm text-red-600 md:col-span-3">{error}</p>}

            <button className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white md:col-span-3">
              Save Review Cycle
            </button>
          </form>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Cycle Name</th>
              <th className="px-4 py-3">Start Date</th>
              <th className="px-4 py-3">End Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {cycles.map(cycle => (
              <tr key={cycle.id} className="border-t">
                <td className="px-4 py-3 font-semibold">{cycle.name}</td>
                <td className="px-4 py-3">{cycle.start}</td>
                <td className="px-4 py-3">{cycle.end}</td>
                <td className="px-4 py-3"><StatusBadge status={cycle.status} /></td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleCycle(cycle.id)} className="rounded-lg border px-3 py-1.5 text-xs hover:bg-gray-50">
                    {cycle.status === 'Active' ? 'Close Cycle' : 'Reopen Cycle'}
                  </button>
                </td>
              </tr>
            ))}
            {!cycles.length && <tr><td colSpan="5" className="p-6 text-center text-gray-500">No review cycles available.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Reviews({ reviews, setReviews }) {
  const [filter, setFilter] = useState('All');

  const filtered = reviews.filter(r => filter === 'All' || r.status === filter);

  return (
    <div>
      <SectionHeading title="Performance Reviews" description="Monitor employee review submissions and manager evaluations" />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: 'Total Reviews', value: reviews.length, color: 'text-indigo-600' },
          { label: 'Completed', value: reviews.filter(r => r.status === 'Completed').length, color: 'text-green-600' },
          { label: 'Pending', value: reviews.filter(r => r.status === 'Pending' || r.status === 'Awaiting Manager').length, color: 'text-amber-600' },
        ].map(item => (
          <div key={item.label} className="rounded-xl border bg-white p-4">
            <p className="text-xs text-gray-500">{item.label}</p>
            <p className={`mt-1 text-xl font-bold ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {['All', 'Pending', 'Submitted', 'Awaiting Manager', 'Completed'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-lg px-3 py-1.5 text-xs ${filter === s ? 'bg-indigo-600 text-white' : 'border bg-white text-gray-600'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Manager</th>
              <th className="px-4 py-3">Review Period</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-semibold">{r.employee}</td>
                <td className="px-4 py-3">{r.department}</td>
                <td className="px-4 py-3">{r.manager}</td>
                <td className="px-4 py-3">{r.period}</td>
                <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                <td className="px-4 py-3">
                  {r.status !== 'Completed' && (
                    <button
                      onClick={() => setReviews(reviews.map(item =>
                        item.id === r.id ? { ...item, status: 'Completed' } : item
                      ))}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      Mark completed
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan="6" className="p-6 text-center text-gray-500">No reviews found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Reports({ departments, employees }) {
  const [department, setDepartment] = useState('All');

  const filtered = employees.filter(e =>
    department === 'All' || e.department === department
  );

  function exportCSV() {
    const rows = [
      ['Employee ID', 'Employee', 'Department', 'Rating', 'Task Completion', 'Review Status'],
      ...filtered.map(e => [
        e.id, e.name, e.department, e.rating, `${e.completion}%`, e.status,
      ]),
    ];

    const csv = rows.map(row =>
      row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')
    ).join('\n');

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    );

    const link = document.createElement('a');
    link.href = url;
    link.download = 'performance-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <SectionHeading
        title="Performance Reports"
        description="Generate organisation-wide and department-wise performance reports"
        action={
          <button onClick={exportCSV} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700">
            <Download size={16} /> Export CSV
          </button>
        }
      />

      <div className="mb-4">
        <select value={department} onChange={e => setDepartment(e.target.value)} className="rounded-lg border px-3 py-2 text-sm">
          <option value="All">All Departments</option>
          {departments.map(d => <option key={d.name}>{d.name}</option>)}
        </select>
      </div>

      <div className="rounded-xl border bg-white p-4">
        <h3 className="mb-3 font-semibold">Employee Performance Report</h3>
        <EmployeeTable employees={filtered} />
      </div>
    </div>
  );
}

export function PerformancePage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [cycles, setCycles] = useState(INITIAL_CYCLES);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview departments={DEPARTMENTS} reviews={reviews} />;
      case 'departments':
        return <Departments departments={DEPARTMENTS} />;
      case 'cycles':
        return <ReviewCycles cycles={cycles} setCycles={setCycles} />;
      case 'reviews':
        return <Reviews reviews={reviews} setReviews={setReviews} />;
      case 'reports':
        return <Reports departments={DEPARTMENTS} employees={EMPLOYEES} />;
      default:
        return <Overview departments={DEPARTMENTS} reviews={reviews} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-3 md:p-4">

      {/* Compact Page Header */}
      <div className="mb-4">
        <div className="mb-2 flex items-center gap-2 text-xs text-gray-400">
          <span>Dashboard</span>
          <ChevronRight size={13} />
          <span className="font-medium text-gray-700">Performance Management</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Performance Management
            </h1>
            <p className="mt-0.5 text-xs text-gray-500">
              Monitor employee performance, review cycles and organisational progress.
            </p>
          </div>

          <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
            HR Administrator
          </span>
        </div>
      </div>

      {/* Compact Navigation Tabs */}
      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-gray-200">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition ${activeTab === item.id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
            >
              <Icon size={16} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Section Content */}
      {renderContent()}

    </div>
  );
}

export default PerformancePage;
