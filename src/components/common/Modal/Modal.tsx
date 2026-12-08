import { useEffect, useRef, type ReactNode } from 'react';

export type ModalProps = {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  overlayTestId?: string;
};

export function Modal({
  title,
  subtitle,
  onClose,
  children,
  wide = false,
  overlayTestId,
}: ModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    closeRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length < 2) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--scrim)] p-3 sm:p-6"
      data-testid={overlayTestId}
    >
      <section
        aria-labelledby="app-modal-title"
        aria-modal="true"
        className={`max-h-[calc(100dvh-24px)] w-full overflow-y-auto rounded-[28px] bg-white p-5 shadow-[0_12px_32px_rgba(42,22,51,.14)] sm:p-7 ${wide ? 'max-w-[860px]' : 'max-w-[640px]'}`}
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <header className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold" id="app-modal-title">
              {title}
            </h2>
            {subtitle && <p className="text-sm text-[var(--text-muted)]">{subtitle}</p>}
          </div>
          <button
            aria-label="Fechar"
            className="min-h-11 min-w-11 rounded-xl border border-[#ddd3e2] bg-white text-lg text-[var(--primary-dark)]"
            onClick={onClose}
            ref={closeRef}
            type="button"
          >
            ×
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}
