import { useId, useState } from "react";
export default function Tabs({
  items = [],
  value,
  defaultValue,
  onChange,
  label = "Sections",
}) {
  const [local, setLocal] = useState(defaultValue ?? items[0]?.value);
  const active = value ?? local;
  const id = useId();
  return (
    <div className="ds-tabs">
      <div className="ds-tabs__list" role="tablist" aria-label={label}>
        {items.map((item, index) => (
          <button
            key={item.value}
            id={`${id}-${item.value}`}
            role="tab"
            type="button"
            aria-selected={active === item.value}
            aria-controls={`${id}-panel`}
            tabIndex={active === item.value ? 0 : -1}
            className="ds-tab"
            onClick={() => {
              setLocal(item.value);
              onChange?.(item.value);
            }}
            onKeyDown={(event) => {
              if (
                !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
              )
                return;
              event.preventDefault();
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? items.length - 1
                    : (index +
                        (event.key === "ArrowRight" ? 1 : -1) +
                        items.length) %
                      items.length;
              const itemNext = items[next];
              setLocal(itemNext.value);
              onChange?.(itemNext.value);
              document.getElementById(`${id}-${itemNext.value}`)?.focus();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${active}`}
      >
        {items.find((item) => item.value === active)?.content}
      </div>
    </div>
  );
}
