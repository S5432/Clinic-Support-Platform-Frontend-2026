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
        Your current role does not have access to this workspace. If you think
        this is a mistake, ask a clinic administrator to review your access.
      </EmptyState>
    </div>
  );
}
