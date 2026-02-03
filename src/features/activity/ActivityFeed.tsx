"use client";

import React, { useCallback, CSSProperties, ComponentType } from "react";
import { List } from "react-window";
import { AutoSizer } from "react-virtualized-auto-sizer";
import { LogbookEntry } from "./useLogbook";
import { ActivityItem } from "./ActivityItem";

interface ActivityFeedProps {
  entries: LogbookEntry[];
}

// Fixed height for each activity item (matches the component's padding/sizing)
const ITEM_HEIGHT = 76;

// Custom props passed via rowProps
interface CustomRowProps {
  entries: LogbookEntry[];
}

// Full row component props (custom + provided by List)
interface RowComponentProps extends CustomRowProps {
  index: number;
  style: CSSProperties;
}

// Row component that receives entries via rowProps
function RowComponent({ index, style, entries }: RowComponentProps) {
  const entry = entries[index];
  if (!entry) return null;

  return (
    <div style={style}>
      <ActivityItem entry={entry} />
    </div>
  );
}

// react-window v2 List props (types don't match @types/react-window v1)
interface ListV2Props<T> {
  height: number;
  style?: CSSProperties;
  rowCount: number;
  rowHeight: number;
  rowComponent: ComponentType<RowComponentProps>;
  rowProps: T;
  overscanCount?: number;
}

// Cast List to v2 API type
const ListV2 = List as unknown as React.ComponentType<ListV2Props<CustomRowProps>>;

export function ActivityFeed({ entries }: ActivityFeedProps) {
  const renderList = useCallback(
    ({ height, width }: { height: number | undefined; width: number | undefined }) => {
      if (!height || !width) return null;
      return (
        <ListV2
          height={height}
          style={{ width }}
          rowCount={entries.length}
          rowHeight={ITEM_HEIGHT}
          rowComponent={RowComponent}
          rowProps={{ entries }}
          overscanCount={5}
        />
      );
    },
    [entries]
  );

  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="h-full">
      <AutoSizer renderProp={renderList} />
    </div>
  );
}
