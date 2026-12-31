import { pageItems } from "../../utils/navigation.js";
import { formatNumber } from "../../utils/format.js";
import Icon from "./Icon.jsx";

export default function Pagination({
  page,
  pages,
  total,
  pageSize,
  onPage,
  noun = "users",
  disabled = false,
}) {
  if (!total) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav className="pagination" aria-label="Pagination">
      <p className="pagination__summary">
        Showing {formatNumber(from)}–{formatNumber(to)} of {formatNumber(total)}{" "}
        {noun}
      </p>
      {pages > 1 && (
        <ul className="pagination__list">
          <li>
            <button
              type="button"
              className="page-btn"
              onClick={() => onPage(page - 1)}
              disabled={disabled || page <= 1}
              aria-label="Previous page"
            >
              <Icon name="chevron-left" size={16} />
            </button>
          </li>
          {pageItems(page, pages).map((item) =>
            typeof item === "string" ? (
              <li key={item} className="pagination__gap" aria-hidden="true">
                …
              </li>
            ) : (
              <li key={item}>
                <button
                  type="button"
                  className={`page-btn ${item === page ? "is-current" : ""}`}
                  onClick={() => onPage(item)}
                  disabled={disabled}
                  aria-label={`Page ${item}`}
                  aria-current={item === page ? "page" : undefined}
                >
                  {item}
                </button>
              </li>
            ),
          )}
          <li>
            <button
              type="button"
              className="page-btn"
              onClick={() => onPage(page + 1)}
              disabled={disabled || page >= pages}
              aria-label="Next page"
            >
              <Icon name="chevron-right" size={16} />
            </button>
          </li>
        </ul>
      )}
    </nav>
  );
}
