import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import EmptyState from "../components/ui/EmptyState.jsx";
import { ButtonLink } from "../components/ui/Button.jsx";

export default function ForbiddenPage() {
  useDocumentTitle("No permission");
  return (
    <div className="glass card">
      <EmptyState
        icon="shield"
        title="You don’t have permission to view this page"
        action={<ButtonLink to="/">Back to dashboard</ButtonLink>}
      >
        This area is only available to administrators. If you think you should have access, ask an admin to update your role.
      </EmptyState>
    </div>
  );
}
