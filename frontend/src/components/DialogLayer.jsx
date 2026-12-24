import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

// A stack allows nested application dialogs without competing focus traps.
const openDialogs = [];
let previousOverflow;
let previousInert;
const focusable = 'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]';

export default function DialogLayer({ children, onClose, label = 'Dialog', className = '', style, busy = false }) {
    const elementRef = useRef(null);
    const callbacks = useRef({ onClose, busy });
    useEffect(() => { callbacks.current = { onClose, busy }; }, [onClose, busy]);

    useEffect(() => {
        const element = elementRef.current;
        const trigger = document.activeElement;
        const root = document.getElementById('root');
        if (openDialogs.length === 0) {
            previousOverflow = document.body.style.overflow;
            previousInert = root?.inert;
            document.body.style.overflow = 'hidden';
            if (root) root.inert = true;
        }
        openDialogs.push(element);
        element.focus();
        const onKeyDown = (event) => {
            if (openDialogs.at(-1) !== element) return;
            if (event.key === 'Escape' && callbacks.current.onClose && !callbacks.current.busy) {
                event.preventDefault();
                event.stopPropagation();
                callbacks.current.onClose();
            }
            if (event.key !== 'Tab') return;
            const controls = [...element.querySelectorAll(focusable)].filter(control => control.getClientRects().length);
            const first = controls[0];
            const last = controls.at(-1);
            if (!first) { event.preventDefault(); element.focus(); return; }
            if (event.shiftKey && (document.activeElement === first || document.activeElement === element)) {
                event.preventDefault(); last.focus();
            } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === element)) {
                event.preventDefault(); first.focus();
            }
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => {
            document.removeEventListener('keydown', onKeyDown, true);
            openDialogs.splice(openDialogs.indexOf(element), 1);
            if (!openDialogs.length) {
                document.body.style.overflow = previousOverflow;
                if (root) root.inert = previousInert;
            }
            if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
        };
    }, []);

    return createPortal(
        <div ref={elementRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label}
            className={`modal-backdrop ${className}`} style={style}
            onMouseDown={event => {
                if (event.target === event.currentTarget && !busy) onClose?.();
            }}>
            {children}
        </div>, document.body
    );
}
