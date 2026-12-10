import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Dropdown component.
 * @param {string} label - Trigger button label
 * @param {Array<{label, onClick, icon?, danger?}>} items - Menu items
 * @param {'left'|'right'} align - Menu alignment relative to trigger
 */
export default function Dropdown({ label, items = [], align = 'left', children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const alignClass = align === 'right' ? 'right-0' : 'left-0';

  return (
    <div ref={ref} className="relative inline-block">
      {/* Trigger */}
      {children ? (
        <div onClick={() => setOpen((p) => !p)} className="cursor-pointer">
          {children}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          aria-haspopup="true"
          aria-expanded={open}
          className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-savanna)] transition-colors"
        >
          {label}
          <ChevronDown
            size={14}
            className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          />
        </button>
      )}

      {/* Menu */}
      {open && (
        <div
          role="menu"
          className={`absolute ${alignClass} top-full mt-1 z-40 min-w-[160px] bg-white border border-gray-200 rounded-sm shadow-lg py-1`}
        >
          {items.map((item, i) =>
            item === 'divider' ? (
              <hr key={i} className="my-1 border-gray-100" />
            ) : (
              <button
                key={i}
                role="menuitem"
                onClick={() => { item.onClick?.(); setOpen(false); }}
                className={[
                  'w-full text-left flex items-center gap-2 px-4 py-2 text-sm transition-colors',
                  item.danger
                    ? 'text-red-600 hover:bg-red-50'
                    : 'text-[var(--color-ink)] hover:bg-gray-50',
                ].join(' ')}
              >
                {item.icon && <span className="shrink-0">{item.icon}</span>}
                {item.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
