import { useCallback, useLayoutEffect, useMemo, useRef } from "react";
import type { MockDataset } from "./mockDataset";

const QUERY_COLUMNS = [
  "grid_id",
  "longitude",
  "latitude",
  "area_size_km2",
  "population_count",
  "population_density",
];

const QUERY_COLUMN_WIDTHS = ["10%", "14%", "14%", "17%", "20%", "25%"];

const QUERY_ROWS = Array.from({ length: 30 }, (_, index) => {
  const population = 98_000 + ((index * 23_000) % 89_000);
  const areaSize = 9.8 + ((index * 1.3) % 7.2);

  return [
    String(index + 1),
    (54.363716 + index * 0.005613).toFixed(6),
    (24.488927 - index * 0.007369).toFixed(6),
    areaSize.toFixed(1),
    population.toLocaleString("en-US"),
    Math.round(population / areaSize).toLocaleString("en-US"),
  ];
});

type PreviewTable = { columns: string[]; widths: string[]; minWidth?: number; rows: string[][] };

const QUERY_TABLE: PreviewTable = { columns: QUERY_COLUMNS, widths: QUERY_COLUMN_WIDTHS, rows: QUERY_ROWS };

/** Width of a mono character and the cell padding, to size columns to what they hold. */
const CHARACTER_PX = 8;
const CELL_PADDING_PX = 36;

function sampleTable({ columns, rows }: MockDataset): PreviewTable {
  const cells = rows.map((row) => columns.map(({ name }) => String(row[name] ?? "")));
  const widths = columns.map(({ name }, i) => {
    const longest = cells.reduce((length, row) => Math.max(length, row[i].length), name.length);
    return Math.min(longest, 36) * CHARACTER_PX + CELL_PADDING_PX;
  });
  return {
    columns: columns.map(({ name }) => name),
    widths: widths.map((width) => `${width}px`),
    minWidth: widths.reduce((sum, width) => sum + width, 0),
    rows: cells,
  };
}

/** Query results; `dataset` swaps in the table a map visual draws. */
export default function DataSourceQueryPreview({ dataset }: { dataset?: MockDataset | null }) {
  const table = useMemo(() => (dataset ? sampleTable(dataset) : QUERY_TABLE), [dataset]);
  const size = table.minWidth ? { minWidth: table.minWidth } : undefined;
  const headerRef = useRef<HTMLTableElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const syncScrollIndicator = useCallback(() => {
    const scroller = scrollRef.current;
    const indicator = indicatorRef.current;
    if (!scroller || !indicator) return;
    // The header sits outside the scroller, so it follows sideways scrolling by hand.
    if (headerRef.current) headerRef.current.style.transform = `translateX(${-scroller.scrollLeft}px)`;
    const { clientHeight, scrollHeight, scrollTop } = scroller;
    const scrollable = scrollHeight > clientHeight + 1;
    indicator.hidden = !scrollable;
    if (!scrollable) return;
    const trackHeight = Math.max(0, clientHeight - 4);
    const indicatorHeight = Math.max(
      24,
      (clientHeight / scrollHeight) * trackHeight,
    );
    const maxScrollTop = scrollHeight - clientHeight;
    const maxIndicatorTop = Math.max(0, trackHeight - indicatorHeight);
    const indicatorTop =
      scroller.offsetTop +
      2 +
      (scrollTop / Math.max(maxScrollTop, 1)) * maxIndicatorTop;
    indicator.style.height = `${indicatorHeight}px`;
    indicator.style.transform = `translateY(${indicatorTop}px)`;
  }, []);

  useLayoutEffect(() => {
    syncScrollIndicator();
    const scroller = scrollRef.current;
    if (!scroller) return;
    const observer = new ResizeObserver(syncScrollIndicator);
    observer.observe(scroller);
    const body = scroller.querySelector("table");
    if (body) observer.observe(body);
    return () => observer.disconnect();
  }, [syncScrollIndicator, table]);

  return (
    <div className="data-source-query-preview" aria-label="Query results">
      <table ref={headerRef} className="data-source-query-preview__header" style={size}>
        <colgroup>
          {table.widths.map((width, index) => (
            <col key={table.columns[index]} style={{ width }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {table.columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
      </table>
      <div
        ref={scrollRef}
        className="data-source-query-preview__scroll"
        onScroll={syncScrollIndicator}
      >
        <table aria-label="Query result rows" style={size}>
          <colgroup>
            {table.widths.map((width, index) => (
              <col key={table.columns[index]} style={{ width }} />
            ))}
          </colgroup>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((value, index) => (
                  <td key={table.columns[index]} title={dataset ? value : undefined}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <span
        ref={indicatorRef}
        className="data-source-query-preview__scroll-indicator"
        aria-hidden="true"
      />
    </div>
  );
}
