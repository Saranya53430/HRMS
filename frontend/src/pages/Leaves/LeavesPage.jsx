import { ShieldAlert } from "lucide-react";
import { Card, EmptyState, PageHeader } from "../../components/common";
import { ROLES, normalizeRole } from "../../utils/roles";
import { AdminDashboard } from "./AdminDashboard/AdminDashboard.jsx";
import { HRDashboard } from "./HRDashboard/HRDashboard.jsx";
import { ManagerDashboard } from "./ManagerDashboard/ManagerDashboard.jsx";
import "./leaves.css";

const KNOWN_ROLE_VALUES = new Set([
  ROLES.ADMIN,
  ROLES.HR,
  ROLES.MANAGER,
  "hr administrator",
]);

function resolveValidatedRole(rawRole) {
  if (typeof rawRole !== "string") return null;
  const cleaned = rawRole.trim().toLowerCase();
  if (!cleaned || !KNOWN_ROLE_VALUES.has(cleaned)) return null;
  return normalizeRole(cleaned);
}

export function LeavesPage({ user }) {
  const role = resolveValidatedRole(user?.role);

  if (!role) {
    return (
      <div className="leave-dashboard">
        <PageHeader
          title="Leave Management"
          description="Unable to verify your role for Leave Management access."
          breadcrumbs={[
            { label: "Dashboard", to: "/dashboard" },
            { label: "Leave Management" },
          ]}
        />
        <Card>
          <EmptyState
            icon={ShieldAlert}
            title="Access Denied"
            description="Your account role is missing or unrecognized. Please sign in again with a valid role to access Leave Management."
          />
        </Card>
      </div>
    );
  }

  if (role === ROLES.ADMIN) {
    return <AdminDashboard />;
  }

  if (role === ROLES.HR) {
    return <HRDashboard />;
  }

  if (role === ROLES.MANAGER) {
    return <ManagerDashboard />;
  }

  return null;
}