import { cn } from "../../lib/utils";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  render?: (row: T) => React.ReactNode;
  className?: string;
  align?: "left" | "center" | "right";
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  onRowClick?: (row: T) => void;
  selectable?: boolean;
  selected?: Set<string | number>;
  onSelectionChange?: (next: Set<string | number>) => void;
  emptyMessage?: string;
  footer?: React.ReactNode;
}

const alignClass = { left: "text-left", center: "text-center", right: "text-right" } as const;

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  selectable = false,
  selected,
  onSelectionChange,
  emptyMessage = "Aucune donnée",
  footer,
}: DataTableProps<T>) {
  const allSelected = selectable && rows.length > 0 && rows.every((r) => selected?.has(rowKey(r)));

  const toggleAll = () => {
    if (!onSelectionChange) return;
    const next = new Set(selected ?? []);
    if (allSelected) rows.forEach((r) => next.delete(rowKey(r)));
    else rows.forEach((r) => next.add(rowKey(r)));
    onSelectionChange(next);
  };

  const toggleOne = (key: string | number) => {
    if (!onSelectionChange) return;
    const next = new Set(selected ?? []);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onSelectionChange(next);
  };

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {selectable && (
                <th className="bg-sand px-4 py-[11px] w-10">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="accent-navy cursor-pointer"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    "bg-sand px-4 py-[11px] text-[11.5px] font-bold uppercase tracking-[0.6px] text-muted border-b border-line",
                    alignClass[col.align ?? "left"],
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="px-4 py-10 text-center text-[13px] text-muted"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const key = rowKey(row);
                return (
                  <tr
                    key={key}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      "border-b border-line last:border-0 transition-colors",
                      onRowClick && "cursor-pointer hover:bg-[rgba(248,246,240,.7)]",
                    )}
                  >
                    {selectable && (
                      <td className="px-4 py-[13px]" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selected?.has(key) ?? false}
                          onChange={() => toggleOne(key)}
                          className="accent-navy cursor-pointer"
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          "px-4 py-[13px] text-[13.5px] text-ink align-middle",
                          alignClass[col.align ?? "left"],
                          col.className,
                        )}
                      >
                        {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? "")}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {footer}
    </div>
  );
}
