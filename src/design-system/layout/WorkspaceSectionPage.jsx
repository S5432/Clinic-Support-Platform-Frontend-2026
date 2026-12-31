import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import EmptyState from "../components/EmptyState.jsx";
import GlassSurface from "../components/GlassSurface.jsx";
import { Layers3 } from "lucide-react";
export default function WorkspaceSectionPage() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const segment = pathname.split("/").filter(Boolean).at(-1) || "workspace";
  const defaultTitle = segment
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
  const title = t(`nav.${segment}`, defaultTitle);
  useDocumentTitle(title);
  return (
    <GlassSurface className="workspace-section">
      <p className="eyebrow">CARE LINGUA WORKSPACE</p>
      <h1>{title}</h1>
      <EmptyState
        icon={Layers3}
        title={t("shell.sectionComing")}
        description={t("shell.sectionDescription")}
      />
    </GlassSurface>
  );
}
