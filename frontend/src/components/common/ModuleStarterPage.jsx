import { useState } from 'react';
import { Code2, Layers, GitBranch } from 'lucide-react';
import { PageHeader, Card, Badge, Button, EmptyState, Modal } from '../common';

/**
 * Shared starter template used by each of the six core HRMS modules.
 * Module developers can replace individual sections below with their own components,
 * forms, tables, and REST API integrations in their assigned feature branch.
 */
export function ModuleStarterPage({
  title,
  description,
  developer,
  branchName,
  sections = [],
}) {
  const [selectedSection, setSelectedSection] = useState(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: title },
        ]}
        badge={<Badge tone="indigo">Starter Placeholder</Badge>}
        actions={
          <Badge tone="neutral">
            Developer: {developer}
          </Badge>
        }
      />

      {/* Developer assignment banner */}
      <div className="flex flex-col gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Code2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Module Ready for Development — Assigned to {developer}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              Implement UI components, API services, and business logic for these planned sections on your feature branch.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-mono text-indigo-700 shrink-0">
          <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{branchName}</span>
        </div>
      </div>

      {/* Planned module sections */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {sections.map((section, index) => (
          <Card
            key={section.title}
            title={section.title}
            subtitle={`Planned Section ${index + 1}`}
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedSection(section)}
              >
                View Scope
              </Button>
            }
          >
            <EmptyState
              icon={Layers}
              title={`${section.title} (Placeholder)`}
              description={section.description}
            />
          </Card>
        ))}
      </div>

      {/* Section scope dialog demonstrating reusable Modal component */}
      <Modal
        isOpen={Boolean(selectedSection)}
        onClose={() => setSelectedSection(null)}
        title={selectedSection?.title}
        subtitle={`${title} — Starter Scope`}
        footer={
          <Button variant="primary" size="sm" onClick={() => setSelectedSection(null)}>
            Close
          </Button>
        }
      >
        <p className="text-sm text-slate-600">{selectedSection?.description}</p>
        <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">Suggested Next Steps:</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4">
            <li>Coordinate database table requirements with Fathima.</li>
            <li>Create backend endpoints under <code className="font-mono">backend/src/routes/</code>.</li>
            <li>Add frontend API helpers under <code className="font-mono">frontend/src/services/</code>.</li>
          </ul>
        </div>
      </Modal>
    </div>
  );
}
