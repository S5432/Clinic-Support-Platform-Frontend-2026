import { AuthShell } from "../components/layout/AuthLayout.jsx";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import AuthHeading from "../components/ui/AuthHeading.jsx";
import { ButtonLink } from "../components/ui/Button.jsx";
import Icon from "../components/ui/Icon.jsx";

export default function NotFoundPage() {
  useDocumentTitle("Page not found");
  return (
    <AuthShell>
      <AuthHeading
        title="Page not found"
        icon={<Icon name="search" size={26} />}
      >
        The page you’re looking for doesn’t exist or has moved.
      </AuthHeading>
      <ButtonLink to="/" block>
        Go to the dashboard
      </ButtonLink>
    </AuthShell>
  );
}
