import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { listUsers } from "../../../api/adminUsers.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import {
  displayName,
  formatDate,
  formatNumber,
} from "../../../utils/format.js";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import GlassCard from "../../../components/ui/GlassCard.jsx";
import { SelectField } from "../../../components/ui/Field.jsx";
import Button from "../../../components/ui/Button.jsx";
import Avatar from "../../../components/ui/Avatar.jsx";
import Badge from "../../../components/ui/Badge.jsx";
import Skeleton from "../../../components/ui/Skeleton.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import Pagination from "../../../components/ui/Pagination.jsx";
import Icon from "../../../components/ui/Icon.jsx";
import { adminKeys } from "../queries.js";
import { DEFAULTS, readParams, toApiQuery } from "../listParams.js";
import { RoleBadges, StatusBadges } from "../components/UserBadges.jsx";
import UserMenu from "../components/UserMenu.jsx";
import UserActionDialogs from "../components/UserActionDialogs.jsx";

export default function UsersPage() {
  useDocumentTitle("Users");
  const { user: me } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const params = useMemo(() => readParams(searchParams), [searchParams]);

  // ---- URL <-> state -------------------------------------------------------------------------------
  const update = useCallback(
    (patch, { resetPage = true, replace = false } = {}) => {
      const next = { ...readParams(searchParams), ...patch };
      if (resetPage && !("page" in patch)) next.page = 1;
      const out = new URLSearchParams();
      for (const [key, value] of Object.entries(next)) {
        if (value !== DEFAULTS[key] && value !== "")
          out.set(key, String(value));
      }
      setSearchParams(out, { replace });
    },
    [searchParams, setSearchParams],
  );

  // Debounced search box. `committed` remembers what we wrote to the URL so typing isn't overwritten.
  const [searchText, setSearchText] = useState(params.q);
  const committed = useRef(params.q);
  const timer = useRef(null);

  useEffect(() => {
    if (params.q !== committed.current) {
      committed.current = params.q;
      setSearchText(params.q); // changed from outside (Clear filters, back button)
    }
  }, [params.q]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function onSearchChange(value) {
    setSearchText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      committed.current = value.trim();
      update({ q: value.trim() }, { replace: true });
    }, 350);
  }

  function clearFilters() {
    clearTimeout(timer.current);
    committed.current = "";
    setSearchText("");
    setSearchParams(new URLSearchParams());
  }

  // ---- data ----------------------------------------------------------------------------------------
  const apiQuery = useMemo(() => toApiQuery(params), [params]);
  const query = useQuery({
    queryKey: adminKeys.list(apiQuery),
    queryFn: ({ signal }) => listUsers(apiQuery, signal),
    placeholderData: keepPreviousData,
  });
  const data = query.data;

  // Deleting the last row of the last page: step back instead of showing an empty page.
  useEffect(() => {
    if (data && data.pages > 0 && params.page > data.pages)
      update({ page: data.pages }, { replace: true });
  }, [data, params.page, update]);

  const [pending, setPending] = useState(null);
  const filtersActive =
    params.q !== "" ||
    params.status !== "all" ||
    params.verified !== "all" ||
    params.role !== "all";

  return (
    <>
      <PageHeader
        title="Users"
        description="Search, review and manage everyone who has an account."
        actions={
          <Button
            variant="glass"
            icon={<Icon name="refresh" size={17} />}
            loading={query.isFetching && !query.isPending}
            onClick={() => query.refetch()}
          >
            Refresh
          </Button>
        }
      />

      <GlassCard className="filters" aria-label="Filters">
        <div className="filters__grid">
          <div className="field filters__search">
            <label htmlFor="user-search" className="field__label">
              Search
            </label>
            <div className="field__control">
              <Icon name="search" size={17} className="field__icon" />
              <input
                id="user-search"
                type="search"
                className="input input--leading"
                placeholder="Name or email"
                value={searchText}
                maxLength={100}
                onChange={(e) => onSearchChange(e.target.value)}
                autoComplete="off"
              />
            </div>
          </div>
          <SelectField
            label="Status"
            value={params.status}
            onChange={(e) => update({ status: e.target.value })}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </SelectField>
          <SelectField
            label="Email"
            value={params.verified}
            onChange={(e) => update({ verified: e.target.value })}
          >
            <option value="all">All</option>
            <option value="verified">Verified</option>
            <option value="unverified">Unverified</option>
          </SelectField>
          <SelectField
            label="Role"
            value={params.role}
            onChange={(e) => update({ role: e.target.value })}
          >
            <option value="all">All</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </SelectField>
          <div className="filters__sort">
            <SelectField
              label="Sort by"
              value={params.sort}
              onChange={(e) => update({ sort: e.target.value })}
            >
              <option value="created_at">Joined</option>
              <option value="updated_at">Last updated</option>
              <option value="email">Email</option>
              <option value="full_name">Name</option>
            </SelectField>
            <button
              type="button"
              className="icon-btn icon-btn--bordered"
              onClick={() =>
                update({ order: params.order === "asc" ? "desc" : "asc" })
              }
              aria-label={`Sort order: ${params.order === "asc" ? "ascending" : "descending"}. Switch to ${params.order === "asc" ? "descending" : "ascending"}.`}
            >
              <Icon
                name={params.order === "asc" ? "arrow-up" : "arrow-down"}
                size={18}
              />
            </button>
          </div>
        </div>
        {filtersActive && (
          <div className="filters__foot">
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        )}
      </GlassCard>

      <GlassCard padded={false} className="table-card">
        {query.isError && !data ? (
          <div className="card__pad">
            <ErrorAlert
              error={query.error}
              action={
                <Button
                  size="sm"
                  variant="glass"
                  onClick={() => query.refetch()}
                >
                  Try again
                </Button>
              }
            />
          </div>
        ) : query.isPending ? (
          <TableSkeleton />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon="users"
            title={
              filtersActive ? "No users match these filters" : "No users yet"
            }
            action={
              filtersActive ? (
                <Button variant="glass" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : null
            }
          >
            {filtersActive
              ? "Try a different search or remove a filter."
              : "People who register will show up here."}
          </EmptyState>
        ) : (
          <>
            {query.isError && (
              <div className="card__pad">
                <ErrorAlert
                  error={query.error}
                  title="Couldn’t refresh the list"
                />
              </div>
            )}
            <table
              className={`table ${query.isPlaceholderData ? "is-stale" : ""}`}
              aria-busy={query.isFetching}
            >
              <caption className="sr-only">
                Users. {formatNumber(data.total)} in total.
              </caption>
              <thead>
                <tr>
                  <th scope="col">User</th>
                  <th scope="col">Roles</th>
                  <th scope="col">Status</th>
                  <th scope="col">Joined</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((u) => {
                  const isSelf = u.id === me.id;
                  return (
                    <tr key={u.id}>
                      <td data-label="User" className="cell-user">
                        <Link to={`/admin/users/${u.id}`} className="user-cell">
                          <Avatar user={u} size={38} />
                          <span className="user-cell__text">
                            <strong>
                              {displayName(u)}{" "}
                              {isSelf && <Badge tone="accent">You</Badge>}
                            </strong>
                            <small>{u.email}</small>
                          </span>
                        </Link>
                      </td>
                      <td data-label="Roles">
                        <RoleBadges roles={u.roles} />
                      </td>
                      <td data-label="Status">
                        <StatusBadges user={u} />
                      </td>
                      <td data-label="Joined">{formatDate(u.created_at)}</td>
                      <td className="cell-actions">
                        <UserMenu
                          user={u}
                          isSelf={isSelf}
                          onAction={(type, user) => setPending({ type, user })}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="card__pad">
              <Pagination
                page={data.page}
                pages={data.pages}
                total={data.total}
                pageSize={data.page_size}
                disabled={query.isFetching}
                onPage={(page) => update({ page }, { resetPage: false })}
              />
            </div>
          </>
        )}
      </GlassCard>

      <UserActionDialogs pending={pending} onClose={() => setPending(null)} />
    </>
  );
}

function TableSkeleton() {
  return (
    <table className="table" aria-busy="true">
      <caption className="sr-only">Loading users</caption>
      <thead>
        <tr>
          <th scope="col">User</th>
          <th scope="col">Roles</th>
          <th scope="col">Status</th>
          <th scope="col">Joined</th>
          <th scope="col" />
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: 6 }, (_, i) => (
          <tr key={i}>
            <td data-label="User" className="cell-user">
              <span className="user-cell">
                <Skeleton width={38} height={38} radius={999} />
                <span className="user-cell__text">
                  <Skeleton width={140} />
                  <Skeleton width={190} height={11} />
                </span>
              </span>
            </td>
            <td data-label="Roles">
              <Skeleton width={50} height={22} radius={999} />
            </td>
            <td data-label="Status">
              <Skeleton width={120} height={22} radius={999} />
            </td>
            <td data-label="Joined">
              <Skeleton width={80} />
            </td>
            <td className="cell-actions" />
          </tr>
        ))}
      </tbody>
    </table>
  );
}
