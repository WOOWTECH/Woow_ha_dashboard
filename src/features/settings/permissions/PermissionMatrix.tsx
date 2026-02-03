"use client";

import React from "react";
import { usePermissionStore, type PermissionLevel } from "@/stores/permissionStore";


const LEVEL_CONFIG: Record<
  PermissionLevel,
  { label: string; color: string; bgColor: string; borderColor: string }
> = {
  denied: {
    label: "Denied",
    color: "text-red-500",
    bgColor: "bg-red-500/20",
    borderColor: "border-red-500",
  },
  view: {
    label: "View",
    color: "text-blue-500",
    bgColor: "bg-blue-500/20",
    borderColor: "border-blue-500",
  },
  control: {
    label: "Control",
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/20",
    borderColor: "border-yellow-500",
  },
  full: {
    label: "Full",
    color: "text-green-500",
    bgColor: "bg-green-500/20",
    borderColor: "border-green-500",
  },
};

const LEVEL_ORDER: PermissionLevel[] = ["denied", "view", "control", "full"];

function cycleLevel(current: PermissionLevel): PermissionLevel {
  const idx = LEVEL_ORDER.indexOf(current);
  return LEVEL_ORDER[(idx + 1) % LEVEL_ORDER.length];
}

interface PermissionMatrixProps {
  userNames: string[];
  resourceNames: string[];
}

export function PermissionMatrix({ userNames, resourceNames }: PermissionMatrixProps) {
  const { getPermission, setPermission } = usePermissionStore();

  const handleClick = async (userName: string, resourceName: string) => {
    const currentLevel = getPermission(userName, resourceName);
    const newLevel = cycleLevel(currentLevel);
    await setPermission(userName, resourceName, newLevel);
  };

  return (
    <div className="overflow-x-auto rounded-[20px] border border-transparent bg-white/70 dark:bg-slate-900/60 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-bg-secondary">
            <th className="sticky left-0 bg-black/[0.02] dark:bg-white/[0.02] px-4 py-3 text-left font-medium text-text-secondary min-w-[120px] border-r border-transparent">
              User / Resource
            </th>
            {resourceNames.map((resourceName) => (
              <th
                key={resourceName}
                className="px-3 py-3 text-center font-medium text-text-secondary min-w-[90px] whitespace-nowrap"
                title={resourceName}
              >
                {resourceName}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {userNames.map((userName, userIdx) => (
            <tr
              key={userName}
              className={userIdx % 2 === 0 ? "bg-bg-card" : "bg-bg-primary"}
            >
              <td className="sticky left-0 px-4 py-3 border-r border-transparent bg-black/[0.01] dark:bg-white/[0.01]">
                <div className="flex items-center gap-2">
                  {/* Avatar */}
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium bg-bg-secondary text-text-primary">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  {/* Name */}
                  <span className="text-text-primary font-medium">
                    {userName}
                  </span>
                </div>
              </td>
              {resourceNames.map((resourceName) => {
                const level = getPermission(userName, resourceName);
                const config = LEVEL_CONFIG[level];

                return (
                  <td key={resourceName} className="px-3 py-2 text-center">
                    <button
                      onClick={() => handleClick(userName, resourceName)}
                      className={`
                        px-3 py-1.5 rounded-md text-xs font-medium border
                        transition-all duration-150 hover:scale-105 active:scale-95
                        ${config.bgColor} ${config.color} ${config.borderColor}
                      `}
                    >
                      {config.label}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
