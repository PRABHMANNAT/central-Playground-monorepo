'use client';
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
export function Dialog({
  open,
  onClose,
  title,
  children,
  className = '',
  dismissible = true,
  descriptionId,
  headingIcon,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
  dismissible?: boolean;
  descriptionId?: string;
  headingIcon?: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const backdropPointer = useRef(false);
  useEffect(() => {
    if (open) {
      ref.current?.showModal();
      ref.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
    } else ref.current?.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`dialog ${className}`}
      onCancel={(event) => {
        if (!dismissible) event.preventDefault();
        else onClose();
      }}
      onPointerDown={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        backdropPointer.current =
          event.target === ref.current &&
          (event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom);
      }}
      onClick={(e) => {
        if (dismissible && backdropPointer.current && e.target === ref.current) onClose();
      }}
      aria-label={title}
      aria-describedby={descriptionId}
    >
      <div className="dialog-card">
        <div className="section-heading">
          {headingIcon ? (
            <div className="dialog-title-group">
              {headingIcon}
              <h2>{title}</h2>
            </div>
          ) : (
            <h2>{title}</h2>
          )}
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            disabled={!dismissible}
            aria-label="Close dialog"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
