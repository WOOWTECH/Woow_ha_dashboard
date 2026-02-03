"use client";

import React, { useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface AddTodoFormProps {
  onAdd: (summary: string, due?: string) => Promise<void>;
}

export function AddTodoForm({ onAdd }: AddTodoFormProps) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || loading) return;

    setLoading(true);
    try {
      await onAdd(value.trim());
      setValue("");
    } catch (err) {
      console.error("Failed to add item:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-3 bg-black/[0.02] dark:bg-white/[0.02]">
      <div className="flex items-center gap-2">
        <div
          className={cn(
            "w-5 h-5 rounded-full border-2 border-dashed border-text-secondary/50",
            "flex items-center justify-center"
          )}
        >
          <Plus className="w-3 h-3 text-text-secondary" />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add item..."
          disabled={loading}
          className={cn(
            "flex-1 bg-transparent text-sm text-text-primary",
            "placeholder:text-text-secondary",
            "focus:outline-none",
            loading && "opacity-50"
          )}
        />
        {loading && (
          <Loader2 className="w-4 h-4 text-text-secondary animate-spin" />
        )}
      </div>
    </form>
  );
}
