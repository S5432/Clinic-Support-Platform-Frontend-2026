import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../auth/AuthContext.jsx";
import { getUserWorkspaces, WORKSPACES } from "./workspaces.js";
export default function WorkspaceSwitcher({ active, hideSingle = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const workspaces = getUserWorkspaces(user);
  if (workspaces.length < 2)
    return hideSingle ? null : (
      <div className="workspace-label">
        <span className="workspace-label__dot" />
        <span>
          {t(`workspace.${active}`, WORKSPACES[active]?.label || "Workspace")}{" "}
          {t("shell.workspace", "workspace")}
        </span>
      </div>
    );
  return (
    <label className="workspace-switcher">
      <span className="sr-only">
        {t("shell.switchWorkspace", "Switch workspace")}
      </span>
      <select
        aria-label={t("shell.switchWorkspace", "Switch workspace")}
        value={active}
        onChange={(event) => navigate(WORKSPACES[event.target.value].base)}
      >
        {workspaces.map((key) => (
          <option key={key} value={key}>
            {t(`workspace.${key}`, WORKSPACES[key].label)}{" "}
            {t("shell.workspace", "workspace")}
          </option>
        ))}
      </select>
    </label>
  );
}
