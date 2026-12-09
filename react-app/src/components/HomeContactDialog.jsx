import { useEffect, useRef } from "react";
import HomeContactForm from "./HomeContactForm.jsx";
import "./HomeContactDialog.css";

function fitVisualViewport(dialog) {
  const viewport = window.visualViewport;
  if (!viewport || !dialog?.open) return;
  dialog.style.setProperty("--contact-viewport-height", viewport.height + "px");
  dialog.style.setProperty("--contact-viewport-top", viewport.offsetTop + "px");
}

export default function HomeContactDialog({ emailHref }) {
  const dialogRef = useRef(null);
  const headingRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return undefined;
    const sync = () => fitVisualViewport(dialogRef.current);
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
    };
  }, []);

  function openDialog() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    fitVisualViewport(dialog);
    headingRef.current?.focus({ preventScroll: true });
  }

  function restoreFocus() {
    if (!dialogRef.current?.open) triggerRef.current?.focus({ preventScroll: true });
  }

  function containFocus(event) {
    if (event.key !== "Tab") return;
    const controls = [...event.currentTarget.querySelectorAll(
      'button:not(:disabled), a[href], input:not(:disabled):not([tabindex="-1"]), textarea:not(:disabled)',
    )];
    const first = controls[0];
    const last = controls.at(-1);
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === headingRef.current)) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  return (
    <div className="contact-panel__main home-contact-invitation">
      <h3>Got a project, a question, or just want to say hi?</h3>
      <p>Have something in mind? Send me a message.</p>
      <div className="contact-panel__actions">
        <button ref={triggerRef} className="btn btn-primary" type="button" aria-haspopup="dialog" onClick={openDialog}>
          Send a message
        </button>
      </div>
      {/* Keep the form mounted through dismissal so drafts and active requests survive. */}
      <dialog
        className="home-contact-dialog"
        ref={dialogRef}
        aria-labelledby="home-contact-heading"
        onClose={restoreFocus}
        onKeyDown={containFocus}
      >
        <header className="home-contact-dialog__header">
          <h2 id="home-contact-heading" ref={headingRef} tabIndex={-1}>Send me a message</h2>
          <button className="home-contact-dialog__close" type="button" aria-label="Close contact form" onClick={() => dialogRef.current?.close()}>
            <span aria-hidden="true">×</span>
          </button>
        </header>
        <div className="home-contact-dialog__body" data-lenis-prevent>
          <HomeContactForm emailHref={emailHref} />
        </div>
      </dialog>
    </div>
  );
}
