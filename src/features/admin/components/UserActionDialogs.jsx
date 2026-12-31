import { useEffect, useState } from "react";
import { useToast } from "../../../context/ToastContext.jsx";
import { displayName } from "../../../utils/format.js";
import Modal from "../../../components/ui/Modal.jsx";
import Button from "../../../components/ui/Button.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import { TextField } from "../../../components/ui/Field.jsx";
import { useUserMutations } from "../hooks.js";

/**
 * Confirmation dialogs for deactivate / activate / delete.
 * `pending` is { type: "deactivate" | "activate" | "delete", user } or null.
 */
export default function UserActionDialogs({ pending, onClose, onDone }) {
  const { activate, deactivate, remove } = useUserMutations();
  const toast = useToast();
  const [typed, setTyped] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setTyped("");
    setError(null);
    setBusy(false);
  }, [pending]);

  if (!pending) return null;
  const { type, user } = pending;
  const name = displayName(user);
  const typedMatches = typed.trim().toLowerCase() === user.email.toLowerCase();

  async function run() {
    setBusy(true);
    setError(null);
    try {
      if (type === "deactivate") await deactivate.mutateAsync(user.id);
      if (type === "activate") await activate.mutateAsync(user.id);
      if (type === "delete") await remove.mutateAsync(user.id);
      toast.success(
        type === "deactivate"
          ? "User deactivated"
          : type === "activate"
            ? "User reactivated"
            : "User deleted",
        user.email,
      );
      onClose();
      onDone?.(type, user);
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  const copy = {
    deactivate: {
      title: `Deactivate ${name}?`,
      description:
        "They’ll be signed out right away and can’t sign in until you reactivate them. Their data is kept.",
      confirm: "Deactivate",
      variant: "danger",
    },
    activate: {
      title: `Reactivate ${name}?`,
      description: "They’ll be able to sign in again.",
      confirm: "Reactivate",
      variant: "primary",
    },
    delete: {
      title: `Delete ${name} permanently?`,
      description:
        "This erases the account and can’t be undone. If you only need to block access, deactivate the user instead.",
      confirm: "Delete user",
      variant: "danger",
    },
  }[type];

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!busy}
      tone={type === "delete" ? "danger" : "default"}
      title={copy.title}
      description={copy.description}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant={copy.variant}
            loading={busy}
            disabled={type === "delete" && !typedMatches}
            onClick={run}
            data-autofocus={type !== "delete" ? true : undefined}
          >
            {copy.confirm}
          </Button>
        </>
      }
    >
      {type === "delete" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (typedMatches && !busy) run();
          }}
        >
          <TextField
            label={`Type ${user.email} to confirm`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            data-autofocus
          />
        </form>
      )}
      <ErrorAlert error={error} />
    </Modal>
  );
}
