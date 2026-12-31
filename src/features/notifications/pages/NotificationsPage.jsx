import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Bell, CheckCheck, Inbox } from "lucide-react";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../../api/notifications.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { useToast } from "../../../context/ToastContext.jsx";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import GlassCard from "../../../components/ui/GlassCard.jsx";
import Button from "../../../components/ui/Button.jsx";
import Badge from "../../../components/ui/Badge.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import Skeleton from "../../../components/ui/Skeleton.jsx";
import { formatDateTime } from "../../../utils/format.js";
import {
  getNotificationItems,
  notificationMessage,
  notificationTitle,
} from "../notificationUtils.js";

export default function NotificationsPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const toast = useToast();
  useDocumentTitle(t("notifications.title", "Notifications"));
  const query = useQuery({
    queryKey: ["notifications"],
    queryFn: ({ signal }) => listNotifications({ limit: 100 }, signal),
    staleTime: 15_000,
  });
  const items = useMemo(() => getNotificationItems(query.data), [query.data]);
  const unread = Number(
    query.data?.unread_count ?? items.filter((item) => !item.is_read).length,
  );

  const readMutation = useMutation({
    mutationFn: markNotificationRead,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["notifications"] });
      const previous = queryClient.getQueryData(["notifications"]);
      queryClient.setQueryData(["notifications"], (current) =>
        current
          ? {
              ...current,
              unread_count: Math.max(
                0,
                Number(current.unread_count ?? 0) -
                  (getNotificationItems(current).find(
                    (item) => item.id === id && !item.is_read,
                  )
                    ? 1
                    : 0),
              ),
              items: getNotificationItems(current).map((item) =>
                item.id === id ? { ...item, is_read: true } : item,
              ),
            }
          : current,
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous)
        queryClient.setQueryData(["notifications"], context.previous);
      toast.error(
        t("common.error", "Something went wrong"),
        t(
          "notifications.readError",
          "Could not mark this notification as read.",
        ),
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({
        queryKey: ["notifications-unread-count"],
      });
    },
  });
  const allMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({
        queryKey: ["notifications-unread-count"],
      });
      toast.success(
        t("notifications.updated", "Notifications updated"),
        t("notifications.allRead", "All notifications are marked as read."),
      );
    },
    onError: (error) =>
      toast.error(t("common.error", "Something went wrong"), error.message),
  });

  return (
    <>
      <PageHeader
        title={t("notifications.title", "Notifications")}
        description={t(
          "notifications.description",
          "Updates about your appointments and clinic support.",
        )}
        actions={
          <Button
            size="sm"
            variant="glass"
            icon={<CheckCheck size={16} />}
            disabled={unread === 0 || allMutation.isPending}
            loading={allMutation.isPending}
            onClick={() => allMutation.mutate()}
          >
            {t("notifications.markAllRead", "Mark all as read")}
          </Button>
        }
      />
      {query.isPending ? (
        <GlassCard>
          <Skeleton height={72} />
          <Skeleton height={72} />
          <Skeleton height={72} />
        </GlassCard>
      ) : query.isError ? (
        <GlassCard>
          <ErrorAlert error={query.error} />
          <Button variant="glass" onClick={() => query.refetch()}>
            {t("common.retry", "Try again")}
          </Button>
        </GlassCard>
      ) : items.length === 0 ? (
        <GlassCard>
          <EmptyState
            icon="info"
            title={t("notifications.emptyTitle", "You’re all caught up")}
          >
            {t(
              "notifications.emptyDescription",
              "New clinic updates will appear here.",
            )}
          </EmptyState>
        </GlassCard>
      ) : (
        <div className="phase4-list">
          {items.map((item) => (
            <GlassCard
              key={item.id}
              className={`phase4-notification ${item.is_read ? "is-read" : "is-unread"}`}
            >
              <div className="phase4-notification__icon">
                <Bell size={18} />
              </div>
              <div className="phase4-notification__body">
                <div className="phase4-notification__heading">
                  <h2>{notificationTitle(item)}</h2>
                  {!item.is_read && (
                    <Badge tone="info">
                      {t("notifications.unread", "Unread")}
                    </Badge>
                  )}
                </div>
                {notificationMessage(item) && (
                  <p>{notificationMessage(item)}</p>
                )}
                <time dateTime={item.created_at}>
                  {item.created_at ? formatDateTime(item.created_at) : ""}
                </time>
              </div>
              {!item.is_read && (
                <Button
                  size="sm"
                  variant="glass"
                  loading={
                    readMutation.isPending && readMutation.variables === item.id
                  }
                  disabled={readMutation.isPending}
                  onClick={() => readMutation.mutate(item.id)}
                >
                  {t("notifications.markRead", "Mark read")}
                </Button>
              )}
            </GlassCard>
          ))}
        </div>
      )}
      {!query.isPending &&
        !query.isError &&
        items.length > 0 &&
        unread === 0 && (
          <p className="phase4-footnote">
            <Inbox size={15} />{" "}
            {t("notifications.noUnread", "There are no unread notifications.")}
          </p>
        )}
    </>
  );
}
