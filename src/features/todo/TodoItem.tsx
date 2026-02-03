"use client";

import React, { useState, useRef } from "react";
import {
  type TodoItem as TodoItemType,
  getDueDateStatus,
  formatDueDate,
} from "./useTodoItems";
import { useClickOutside } from "@/hooks/useClickOutside";
import {
  Check,
  Circle,
  MoreHorizontal,
  Trash2,
  Edit2,
  Calendar,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface TodoItemProps {
  item: TodoItemType;
  onToggle: () => void;
  onUpdate: (updates: Partial<Pick<TodoItemType, "summary" | "due">>) => void;
  onRemove: () => void;
}

export function TodoItem({ item, onToggle, onUpdate, onRemove }: TodoItemProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(item.summary);
  const [editingDue, setEditingDue] = useState(false);
  const [dueValue, setDueValue] = useState(item.due || "");

  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useClickOutside(menuRef, () => setMenuOpen(false), menuOpen);

  const isCompleted = item.status === "completed";
  const dueStatus = getDueDateStatus(item.due);
  const dueDateText = formatDueDate(item.due);

  const handleSaveEdit = () => {
    if (editValue.trim() && editValue !== item.summary) {
      onUpdate({ summary: editValue.trim() });
    }
    setEditing(false);
  };

  const handleSaveDue = () => {
    onUpdate({ due: dueValue || undefined });
    setEditingDue(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveEdit();
    } else if (e.key === "Escape") {
      setEditValue(item.summary);
      setEditing(false);
    }
  };

  const handleDueKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveDue();
    } else if (e.key === "Escape") {
      setDueValue(item.due || "");
      setEditingDue(false);
    }
  };

  return (
    <div
      className={cn(
        "flex items-start gap-3 px-4 py-3 hover:bg-bg-secondary/30 transition-colors group",
        isCompleted && "opacity-60"
      )}
    >
      {/* Checkbox */}
      <button
        onClick={onToggle}
        className={cn(
          "mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
          isCompleted
            ? "bg-accent border-accent"
            : "border-transparent bg-black/[0.05] dark:bg-white/[0.05] hover:border-accent"
        )}
      >
        {isCompleted && <Check className="w-3 h-3 text-white" />}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {editing ? (
          <input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSaveEdit}
            onKeyDown={handleKeyDown}
            autoFocus
            className="w-full px-2 py-1 text-sm rounded border border-accent bg-bg-secondary text-text-primary focus:outline-none"
          />
        ) : (
          <p
            className={cn(
              "text-sm text-text-primary",
              isCompleted && "line-through"
            )}
          >
            {item.summary}
          </p>
        )}

        {/* Due Date */}
        {editingDue ? (
          <div className="flex items-center gap-2 mt-1">
            <input
              type="date"
              value={dueValue}
              onChange={(e) => setDueValue(e.target.value)}
              onBlur={handleSaveDue}
              onKeyDown={handleDueKeyDown}
              autoFocus
              className="px-2 py-1 text-xs rounded border border-accent bg-bg-secondary text-text-primary focus:outline-none"
            />
            <button
              onClick={handleSaveDue}
              className="p-1 text-green-500 hover:bg-green-500/20 rounded"
            >
              <Check className="w-3 h-3" />
            </button>
            <button
              onClick={() => {
                setDueValue(item.due || "");
                setEditingDue(false);
              }}
              className="p-1 text-red-500 hover:bg-red-500/20 rounded"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          dueDateText && (
            <span
              className={cn(
                "inline-block mt-1 text-xs px-2 py-0.5 rounded-full",
                dueStatus === "overdue" && "bg-red-500/20 text-red-500",
                dueStatus === "today" && "bg-orange-500/20 text-orange-500",
                dueStatus === "upcoming" && "bg-text-secondary/20 text-text-secondary"
              )}
            >
              {dueDateText}
            </span>
          )
        )}
      </div>

      {/* Actions Menu */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className={cn(
            "p-1 rounded hover:bg-bg-secondary transition-opacity",
            "opacity-0 group-hover:opacity-100",
            menuOpen && "opacity-100"
          )}
        >
          <MoreHorizontal className="w-4 h-4 text-text-secondary" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-1 w-40 rounded-[12px] border border-transparent bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_4px_16px_rgba(0,0,0,0.12)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)] z-10 py-1">
            <button
              onClick={() => {
                setEditing(true);
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-text-primary hover:bg-bg-secondary"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
            <button
              onClick={() => {
                setEditingDue(true);
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-text-primary hover:bg-bg-secondary"
            >
              <Calendar className="w-4 h-4" />
              {item.due ? "Change due date" : "Set due date"}
            </button>
            <div className="h-px bg-black/[0.05] dark:bg-white/[0.05] my-1" />
            <button
              onClick={() => {
                onRemove();
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-500/10"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
