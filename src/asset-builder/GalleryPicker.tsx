import { portalRoot } from "./host";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ChevronDownIcon, CloseIcon, SearchIcon } from "./icons";

export type GalleryOption = { value: string; label: string; drawing: ReactNode };

/** Fewer options than this are quicker to look over than to search. */
const SEARCH_FROM = 9;

/** A dropdown whose options are drawings: icons and marker shapes. `noun` is what they are called in the singular. */
export default function GalleryPicker({
  value,
  options,
  noun,
  roomy = false,
  onChange,
}: {
  value: string;
  options: readonly GalleryOption[];
  noun: string;
  /** Larger cells, with names in full. */
  roomy?: boolean;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 320 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const syncMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = Math.max(320, rect.width);
    const estimatedHeight = menuRef.current?.offsetHeight ?? 312;
    const roomBelow = window.innerHeight - rect.bottom - 8;
    const openAbove = roomBelow < estimatedHeight && rect.top > roomBelow;
    setMenuPos({
      top: openAbove
        ? Math.max(8, rect.top - estimatedHeight - 8)
        : rect.bottom + 8,
      left: Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)),
      width,
    });
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setSearch("");
  }, []);

  useEffect(() => {
    if (!open) return;
    syncMenuPosition();
    searchRef.current?.focus();
    const grid = gridRef.current;
    const picked = grid?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (grid && picked) grid.scrollTop = picked.offsetTop - (grid.clientHeight - picked.offsetHeight) / 2;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onLayout = () => syncMenuPosition();
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onLayout);
    window.addEventListener("scroll", onLayout, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onLayout);
      window.removeEventListener("scroll", onLayout, true);
    };
  }, [open, close, syncMenuPosition]);

  const normalizedQuery = search.trim().toLowerCase();
  const filtered = normalizedQuery
    ? options.filter((option) => option.label.toLowerCase().includes(normalizedQuery))
    : options;
  const current = options.find((option) => option.value === value) ?? options[0];
  const searchable = options.length >= SEARCH_FROM;

  const pick = (next: string) => {
    onChange(next);
    close();
  };

  return (
    <div className="cp-picker-wrap icon-picker">
      <button
        ref={triggerRef}
        type="button"
        className={"cp-picker-trigger icon-picker__trigger" + (open ? " is-open" : "")}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`${noun}: ${current.label}`}
        onClick={() => {
          if (open) {
            close();
            return;
          }
          setSearch("");
          syncMenuPosition();
          setOpen(true);
        }}
      >
        <span className="icon-picker__selection">
          {current.drawing}
          <span className="cp-picker-trigger-name">{current.label}</span>
        </span>
        <ChevronDownIcon className="cp-caret" width={16} height={16} aria-hidden="true" />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="cp-picker-menu cp-picker-menu--flyout icon-picker__menu"
            role="dialog"
            aria-label={`Choose a ${noun}`}
            style={
              {
                top: menuPos.top,
                left: menuPos.left,
                width: menuPos.width,
              } as CSSProperties
            }
          >
            <div className="dropdown-menu__inner">
              {searchable && <div className="cp-picker-search">
                <input
                  ref={searchRef}
                  type="search"
                  placeholder={`Search ${options.length} ${noun}s`}
                  aria-label={`Search ${noun}s`}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  onKeyDown={(event) => {
                    event.stopPropagation();
                    if (event.key === "Escape") {
                      close();
                      return;
                    }
                    if (event.key !== "Enter" || !filtered[0]) return;
                    event.preventDefault();
                    pick(filtered[0].value);
                  }}
                />
                {search && (
                  <button
                    type="button"
                    className="cp-picker-search-clear"
                    aria-label="Clear search"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setSearch("")}
                  >
                    <CloseIcon width={14} height={14} strokeWidth={1} aria-hidden="true" />
                  </button>
                )}
                <SearchIcon className="cp-picker-search-ico" width={14} height={14} aria-hidden="true" />
              </div>}

              <div ref={gridRef} className={"icon-picker__grid" + (roomy ? " icon-picker__grid--roomy" : "")} role="listbox" aria-label={`${noun}s`}>
                {filtered.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-label={option.label}
                    aria-selected={option.value === current.value}
                    className={"icon-picker__option" + (option.value === current.value ? " is-selected" : "")}
                    title={option.label}
                    onClick={() => pick(option.value)}
                  >
                    {option.drawing}
                    <span>{option.label}</span>
                  </button>
                ))}
              </div>
              {!filtered.length && <div className="cp-picker-empty">No {noun}s found</div>}
            </div>
          </div>,
          portalRoot(),
        )}
    </div>
  );
}
