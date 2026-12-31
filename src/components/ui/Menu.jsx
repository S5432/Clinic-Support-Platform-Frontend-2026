import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";

const MenuContext = createContext({ close: () => {} });

export function Menu({
  label,
  trigger,
  triggerClassName = "icon-btn",
  align = "end",
  children,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        rootRef.current?.querySelector("[aria-haspopup]")?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    rootRef.current
      ?.querySelector('[role="menuitem"]:not([disabled])')
      ?.focus();
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function onPanelKeyDown(e) {
    if (
      e.key !== "ArrowDown" &&
      e.key !== "ArrowUp" &&
      e.key !== "Home" &&
      e.key !== "End"
    )
      return;
    const items = [
      ...e.currentTarget.querySelectorAll('[role="menuitem"]:not([disabled])'),
    ];
    if (!items.length) return;
    e.preventDefault();
    const index = items.indexOf(document.activeElement);
    let next = index;
    if (e.key === "ArrowDown") next = (index + 1) % items.length;
    if (e.key === "ArrowUp") next = (index - 1 + items.length) % items.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = items.length - 1;
    items[next].focus();
  }

  return (
    <div className="menu" ref={rootRef}>
      <button
        type="button"
        className={triggerClassName}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={panelId}
          role="menu"
          aria-label={label}
          className={`menu__panel glass glass--solid menu__panel--${align}`}
          onKeyDown={onPanelKeyDown}
        >
          <MenuContext.Provider value={{ close: () => setOpen(false) }}>
            {children}
          </MenuContext.Provider>
        </div>
      )}
    </div>
  );
}

export function MenuItem({
  onSelect,
  to,
  icon,
  tone,
  disabled,
  title,
  children,
}) {
  const { close } = useContext(MenuContext);
  const className = `menu__item ${tone === "danger" ? "is-danger" : ""}`.trim();
  if (to) {
    return (
      <Link role="menuitem" to={to} className={className} onClick={close}>
        {icon}
        <span>{children}</span>
      </Link>
    );
  }
  return (
    <button
      type="button"
      role="menuitem"
      className={className}
      disabled={disabled}
      title={title}
      onClick={() => {
        close();
        onSelect?.();
      }}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}

export function MenuLabel({ children }) {
  return <div className="menu__label">{children}</div>;
}

export function MenuSeparator() {
  return <div className="menu__sep" role="separator" />;
}
