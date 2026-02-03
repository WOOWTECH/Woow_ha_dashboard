"use client";

import { memo } from "react";
import { cn } from "@/lib/utils/cn";

interface MdiIconProps {
  path: string;
  size?: number;
  className?: string;
}

/**
 * MdiIcon - Renders Material Design Icons from @mdi/js paths
 *
 * Usage:
 * import { mdiLightbulb } from "@mdi/js";
 * <MdiIcon path={mdiLightbulb} className="text-yellow-500" />
 */
export const MdiIcon = memo(function MdiIcon({
  path,
  size = 24,
  className
}: MdiIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={cn("inline-block flex-shrink-0", className)}
      fill="currentColor"
    >
      <path d={path} />
    </svg>
  );
});

export default MdiIcon;
