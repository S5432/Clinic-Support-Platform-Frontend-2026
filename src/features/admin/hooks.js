import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  activateUser,
  deactivateUser,
  deleteUser,
} from "../../api/adminUsers.js";
import { isApiError } from "../../api/errors.js";
import { adminKeys } from "./queries.js";

/** Mutations + cache updates for admin user actions (docs/FRONTEND_GUIDE.md section 6.6). */
export function useUserMutations() {
  const qc = useQueryClient();

  // After activate / deactivate: replace the row with the returned user instead of refetching, so the
  // row doesn't vanish from a filtered list while the admin is still looking at it.
  const replaceUser = (user) => {
    qc.setQueriesData({ queryKey: adminKeys.lists }, (old) =>
      old?.items
        ? { ...old, items: old.items.map((u) => (u.id === user.id ? user : u)) }
        : old,
    );
    qc.setQueryData(adminKeys.detail(user.id), user);
    qc.invalidateQueries({ queryKey: adminKeys.lists, refetchType: "none" });
    qc.invalidateQueries({ queryKey: adminKeys.stats });
  };

  const deactivate = useMutation({
    mutationFn: deactivateUser,
    onSuccess: replaceUser,
  });
  const activate = useMutation({
    mutationFn: activateUser,
    onSuccess: replaceUser,
  });

  const remove = useMutation({
    mutationFn: deleteUser,
    onSuccess: (_data, id) => {
      qc.setQueriesData({ queryKey: adminKeys.lists }, (old) =>
        old?.items
          ? {
              ...old,
              items: old.items.filter((u) => u.id !== id),
              total: Math.max(0, old.total - 1),
            }
          : old,
      );
      qc.removeQueries({ queryKey: adminKeys.detail(id) });
      qc.invalidateQueries({ queryKey: adminKeys.lists }); // pagination totals changed
      qc.invalidateQueries({ queryKey: adminKeys.stats });
    },
    onError: (err) => {
      if (isApiError(err) && err.code === "USER_NOT_FOUND")
        qc.invalidateQueries({ queryKey: adminKeys.lists });
    },
  });

  return { activate, deactivate, remove };
}
