"use client";

interface Props {
  label: string;
  value: string;
  open: boolean;
  onToggle: () => void;
  options: { key: number; label: string; selected: boolean; pick: () => void }[];
}

export default function Menu({ label, value, open, onToggle, options }: Props) {
  return (
    <div className="relative">
      <button className="ctl" onClick={onToggle} aria-expanded={open} aria-label={`${label}: ${value}`}>{value}</button>
      {open && (
        <ul className="absolute bottom-full right-0 mb-2 max-h-60 min-w-24 overflow-auto rounded-lg border border-line bg-panel py-1 text-sm">
          {options.map((o) => (
            <li key={o.key}>
              <button className={`block w-full px-4 py-1.5 text-left hover:bg-line ${o.selected ? "text-sun" : ""}`} aria-pressed={o.selected} onClick={o.pick}>
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
