import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Modal from "../../components/ui/Modal.jsx";

afterEach(cleanup);

describe("Dialog accessibility", () => {
  it("traps Tab navigation and closes on Escape", () => {
    const onClose = vi.fn();
    render(
      <>
        <button type="button">Opener</button>
        <Modal open onClose={onClose} title="Accessible dialog">
          <button type="button">First action</button>
          <button type="button">Last action</button>
        </Modal>
      </>,
    );
    const first = screen.getByRole("button", { name: "First action" });
    const last = screen.getByRole("button", { name: "Last action" });
    expect(first).toHaveFocus();
    last.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(first).toHaveFocus();
    first.focus();
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(last).toHaveFocus();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
