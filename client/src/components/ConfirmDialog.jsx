import { useEffect, useRef } from 'react';
import { Button } from './Button.jsx';

export function ConfirmDialog({ title, children, confirmLabel, cancelLabel, isBusy, error, onConfirm, onCancel }) {
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    // The browser focuses the first field or button, keeps the keyboard inside, and Escape closes it.
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="dialog"
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <form
        className="dialog__form"
        onSubmit={(event) => {
          event.preventDefault();
          onConfirm(event.currentTarget);
        }}
      >
        <h2 id="dialog-title">{title}</h2>
        {children}
        <ErrorText>{error}</ErrorText>
        <div className="actions">
          <Button kind="quiet" onClick={onCancel}>{cancelLabel}</Button>
          <Button kind="danger" type="submit" isBusy={isBusy}>{confirmLabel}</Button>
        </div>
      </form>
    </dialog>
  );
}

export function ErrorText({ children }) {
  return (
    <div role="alert">
      {children && <p className="error">{children}</p>}
    </div>
  );
}
