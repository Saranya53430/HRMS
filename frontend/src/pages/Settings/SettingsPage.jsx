import { Settings as SettingsIcon } from 'lucide-react';
import { PageHeader, Card, Input, Button, EmptyState, Badge } from '../../components/common';

/**
 * Starter Settings page for workspace preferences and future system configuration.
 */
export function SettingsPage({ user }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage workspace preferences, profile details, and starter system settings."
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Settings' },
        ]}
        badge={<Badge tone="neutral">Starter Placeholder</Badge>}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Profile Summary" subtitle="Placeholder account details from current session">
          <div className="space-y-4">
            <Input
              label="Display Name"
              name="displayName"
              defaultValue={user?.name || 'HR Coordinator'}
              disabled
            />
            <Input
              label="Email Address"
              name="email"
              defaultValue={user?.email || 'coordinator@hrms.local'}
              disabled
            />
            <Input
              label="Role"
              name="role"
              defaultValue={user?.role || 'HR Administrator'}
              disabled
            />
            <div className="pt-1">
              <Button variant="secondary" disabled>
                Profile Editing Coming Soon
              </Button>
            </div>
          </div>
        </Card>

        <Card title="System Configuration" subtitle="Organization-level preferences">
          <EmptyState
            icon={SettingsIcon}
            title="Configuration Placeholders"
            description="Company profile, working hours, notification rules, and role permissions can be added here in future iterations."
          />
        </Card>
      </div>
    </div>
  );
}
