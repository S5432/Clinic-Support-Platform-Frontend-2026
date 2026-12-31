import { useTheme } from "../../context/ThemeContext.jsx";
import Icon from "../ui/Icon.jsx";

const ORDER = ["system", "light", "dark"];
const ICON = { system: "monitor", light: "sun", dark: "moon" };

export default function ThemeToggle() {
  const { preference, setPreference } = useTheme();
  const next = ORDER[(ORDER.indexOf(preference) + 1) % ORDER.length];
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={() => setPreference(next)}
      aria-label={`Theme: ${preference}. Switch to ${next}.`}
      title={`Theme: ${preference}`}
    >
      <Icon name={ICON[preference]} size={19} />
    </button>
  );
}
