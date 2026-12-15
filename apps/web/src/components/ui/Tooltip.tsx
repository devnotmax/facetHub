import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  side?: 'top' | 'bottom';
  className?: string;
}

interface TooltipPosition {
  top: number;
  left: number;
}

export function Tooltip({
  content,
  children,
  disabled = false,
  side = 'top',
  className = '',
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<TooltipPosition | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const offset = 8;

    setPosition({
      top: side === 'top' ? rect.top - offset : rect.bottom + offset,
      left: rect.left + rect.width / 2,
    });
  }, [side]);

  const handleOpen = () => {
    if (disabled) return;
    updatePosition();
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;

    const handleReposition = () => updatePosition();
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);

    return () => {
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (disabled && open) {
      setOpen(false);
    }
  }, [disabled, open]);

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={handleOpen}
        onMouseLeave={handleClose}
        onFocus={handleOpen}
        onBlur={handleClose}
        aria-describedby={!disabled && open ? tooltipId : undefined}
        className={['inline-flex shrink-0 items-center', className].filter(Boolean).join(' ')}
      >
        {children}
      </span>

      {!disabled &&
        open &&
        position &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            style={{ top: position.top, left: position.left }}
            className={[
              'pointer-events-none fixed z-50 w-max max-w-64 -translate-x-1/2 rounded-xl border border-border bg-surface-raised px-3 py-2 text-center text-xs font-medium text-foreground shadow-lg',
              side === 'top' ? '-translate-y-full' : '',
            ].join(' ')}
          >
            {content}
          </div>,
          document.body,
        )}
    </>
  );
}
