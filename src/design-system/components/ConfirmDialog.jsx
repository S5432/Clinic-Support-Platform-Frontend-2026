import { useTranslation } from "react-i18next";
import Dialog from "./Dialog.jsx";
import DsButton from "./Button.jsx";
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  loading = false,
  danger = false,
}) {
  const { t } = useTranslation();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title || t("common.confirm", "Confirm action")}
      description={description}
      footer={
        <>
          <DsButton variant="secondary" onClick={onClose}>
            {cancelLabel || t("common.cancel", "Cancel")}
          </DsButton>
          <DsButton
            variant={danger ? "danger" : "primary"}
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel || t("common.confirm", "Confirm")}
          </DsButton>
        </>
      }
    />
  );
}
