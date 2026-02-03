"use client";

import React, { useState, useMemo, useCallback } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useTodoEntities } from "./useTodoItems";
import { TodoList } from "./TodoList";
import { AddTodoModal } from "./AddTodoModal";
import { CheckSquare, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function TodoView() {
  const { entities, connection } = useHomeAssistant();
  const todoEntities = useTodoEntities(entities);

  // Track collapsed state for each list
  const [collapsedLists, setCollapsedLists] = useState<Set<string>>(new Set());
  const [isAddTodoOpen, setIsAddTodoOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Todo list options for AddTodoModal
  const todoListOptions = useMemo(() => {
    return todoEntities.map((t) => ({
      entityId: t.entityId,
      name: t.name,
    }));
  }, [todoEntities]);

  // Trigger refresh when item is added
  const handleItemAdded = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  const toggleCollapse = (entityId: string) => {
    setCollapsedLists((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(entityId)) {
        newSet.delete(entityId);
      } else {
        newSet.add(entityId);
      }
      return newSet;
    });
  };

  if (todoEntities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <CheckSquare className="w-12 h-12 text-text-secondary mb-4" />
        <h2 className="text-xl font-semibold text-text-primary mb-2">No To-Do Lists Found</h2>
        <p className="text-text-secondary">
          No to-do entities are available in Home Assistant.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
        <h1 className="text-xl font-bold text-text-primary">To-Do</h1>
        <p className="text-sm text-text-secondary mt-1">
          {todoEntities.length} {todoEntities.length === 1 ? "list" : "lists"}
        </p>
      </div>

      {/* Todo Lists */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {todoEntities.map((todoEntity) => {
          const isCollapsed = collapsedLists.has(todoEntity.entityId);

          return (
            <div
              key={todoEntity.entityId}
              className="rounded-[20px] border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)] overflow-hidden"
            >
              {/* List Header */}
              <button
                onClick={() => toggleCollapse(todoEntity.entityId)}
                className="w-full flex items-center justify-between p-4 hover:bg-bg-secondary/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <CheckSquare className="w-5 h-5 text-accent" />
                  <span className="font-medium text-text-primary capitalize">
                    {todoEntity.name}
                  </span>
                  {todoEntity.itemCount > 0 && (
                    <span className="px-2 py-0.5 text-xs rounded-full bg-accent/20 text-accent">
                      {todoEntity.itemCount}
                    </span>
                  )}
                </div>
                {isCollapsed ? (
                  <ChevronDown className="w-5 h-5 text-text-secondary" />
                ) : (
                  <ChevronUp className="w-5 h-5 text-text-secondary" />
                )}
              </button>

              {/* List Content */}
              {!isCollapsed && (
                <div className="bg-black/[0.02] dark:bg-white/[0.02]">
                  <TodoList
                    key={`${todoEntity.entityId}-${refreshKey}`}
                    entityId={todoEntity.entityId}
                    connection={connection}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setIsAddTodoOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-accent text-white shadow-lg
                   hover:bg-accent/90 transition-all hover:scale-105 flex items-center justify-center z-30"
        title="Add Task"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Add Todo Modal */}
      <AddTodoModal
        isOpen={isAddTodoOpen}
        onClose={() => setIsAddTodoOpen(false)}
        connection={connection}
        todoLists={todoListOptions}
        onItemAdded={handleItemAdded}
      />
    </div>
  );
}
