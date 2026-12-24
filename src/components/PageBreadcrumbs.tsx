import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export function PageBreadcrumbs({
  items,
  onNavigate,
}: {
  items: BreadcrumbItem[];
  onNavigate: (path: string) => void;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
    >
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-1 hover:text-ink-900 dark:hover:text-gold-400 transition-colors"
      >
        <Home className="w-3.5 h-3.5 shrink-0" />
        <span>Home</span>
      </button>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600 shrink-0" />
            {item.path && !isLast ? (
              <button
                type="button"
                onClick={() => onNavigate(item.path!)}
                className="hover:text-ink-900 dark:hover:text-gold-400 transition-colors truncate"
              >
                {item.label}
              </button>
            ) : (
              <span className="font-medium text-ink-900 dark:text-slate-200 truncate">
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
