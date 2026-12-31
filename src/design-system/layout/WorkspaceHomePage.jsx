import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { getActiveWorkspace, WORKSPACES } from "../navigation/workspaces.js";
import DayLine from "../components/DayLine.jsx";
import GlassSurface from "../components/GlassSurface.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { CalendarDays } from "lucide-react";
export default function WorkspaceHomePage({
  workspace: fixedWorkspace,
  section = "dashboard",
}) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const workspace = fixedWorkspace || getActiveWorkspace(pathname, user);
  const title = t(
    `workspace.${workspace}`,
    WORKSPACES[workspace]?.label || "Workspace",
  );
  useDocumentTitle(
    `${title} ${section === "dashboard" ? "dashboard" : section}`,
  );
  return (
    <div className="workspace-home">
      <header className="page-heading">
        <div>
          <p className="eyebrow">CARELINGUA / {title.toUpperCase()}</p>
          <h1>
            {section === "dashboard"
              ? t("shell.dashboardTitle", { workspace: title })
              : section}
          </h1>
          <p className="page-heading__description">
            {t("shell.dashboardDescription")}
          </p>
        </div>
      </header>
      <DayLine title={t(`shell.dayLine.${workspace}`)} />
      <div className="workspace-home__grid">
        <GlassSurface>
          <div className="workspace-panel__head">
            <h2>{t("shell.overview")}</h2>
            <span className="ds-status ds-status--teal">
              {t("shell.workspaceReady")}
            </span>
          </div>
          <EmptyState
            icon={CalendarDays}
            title={t("shell.workspaceReadyTitle")}
            description={t("shell.workspaceReadyDescription")}
          />
        </GlassSurface>
        <GlassSurface>
          <h2 className="workspace-panel__title">{t("shell.quickNote")}</h2>
          <p className="muted">{t("shell.phase1Note")}</p>
        </GlassSurface>
      </div>
    </div>
  );
}
