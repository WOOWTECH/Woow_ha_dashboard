"use client";

import React, { useRef, useEffect, useMemo, useCallback } from "react";
import { Grid, useGridRef, type CellComponentProps } from "react-window";
import { AutoSizer } from "react-virtualized-auto-sizer";
import { cn } from "@/lib/utils/cn";
import { EmptyState } from "./EmptyState";

interface DataGridProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  itemHeight?: number;
  minItemWidth?: number;
  gap?: number;
  emptyMessage?: string;
  emptyDescription?: string;
  onClearFilters?: () => void;
  className?: string;
}

interface CellProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  columnCount: number;
  columnWidth: number;
  itemHeight: number;
  gap: number;
}

function CellComponent<T>({
  columnIndex,
  rowIndex,
  style,
  items,
  renderItem,
  columnCount,
  columnWidth,
  itemHeight,
  gap,
}: CellComponentProps<CellProps<T>>) {
  const index = rowIndex * columnCount + columnIndex;
  const item = items[index];

  if (!item) return null;

  // Adjust style to account for gap
  const adjustedStyle: React.CSSProperties = {
    ...style,
    left:
      typeof style.left === "number"
        ? style.left + columnIndex * gap
        : style.left,
    top:
      typeof style.top === "number"
        ? style.top + rowIndex * gap
        : style.top,
    width: columnWidth,
    height: itemHeight,
    padding: 0,
  };

  return <div style={adjustedStyle}>{renderItem(item, index)}</div>;
}

export function DataGrid<T>({
  items,
  renderItem,
  itemHeight = 140,
  minItemWidth = 280,
  gap = 16,
  emptyMessage = "No items found",
  emptyDescription,
  onClearFilters,
  className,
}: DataGridProps<T>) {
  const gridRef = useGridRef(null);
  const prevItemsLengthRef = useRef(items.length);

  // Reset scroll to top when items change significantly (filtered)
  useEffect(() => {
    if (
      gridRef.current &&
      Math.abs(items.length - prevItemsLengthRef.current) > 10
    ) {
      gridRef.current.scrollToCell({
        columnIndex: 0,
        rowIndex: 0,
        behavior: "instant",
      });
    }
    prevItemsLengthRef.current = items.length;
  }, [items.length, gridRef]);

  // Show empty state when no items
  if (items.length === 0) {
    return (
      <EmptyState
        message={emptyMessage}
        description={emptyDescription}
        onClearFilters={onClearFilters}
        className={className}
      />
    );
  }

  const renderGrid = ({ width, height }: { width: number | undefined; height: number | undefined }) => {
    if (!width || !height) {
      return null;
    }

    // Calculate columns based on available width
    const columnCount = Math.max(
      1,
      Math.floor((width + gap) / (minItemWidth + gap))
    );
    const columnWidth = (width - gap * (columnCount - 1)) / columnCount;
    const rowCount = Math.ceil(items.length / columnCount);

    return (
      <Grid<CellProps<T>>
        gridRef={gridRef}
        cellComponent={CellComponent}
        cellProps={{
          items,
          renderItem,
          columnCount,
          columnWidth,
          itemHeight,
          gap,
        }}
        columnCount={columnCount}
        rowCount={rowCount}
        columnWidth={columnWidth + gap}
        rowHeight={itemHeight + gap}
        style={{ width, height }}
        overscanCount={2}
        className="scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent"
      />
    );
  };

  return (
    <div className={cn("flex-1 min-h-0", className)}>
      <AutoSizer renderProp={renderGrid} />
    </div>
  );
}
