import { useTranslation } from "react-i18next";
import Input from "./Input.jsx";
export default function DatePicker({ label, ...props }) {
  const { t } = useTranslation();
  return (
    <Input type="date" label={label || t("common.date", "Date")} {...props} />
  );
}
