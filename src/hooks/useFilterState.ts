"use client";

import { useState, useCallback, useMemo } from "react";
import type { FilterState } from "@/components/filtering";

const initialFilters: FilterState = {
  search: "",
  areas: [],
  domains: [],
  labels: [],
  states: [],
};

/**
 * Hook to manage page-local filter state.
 * Resets when component unmounts (navigation).
 */
export function useFilterState() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const setSearch = useCallback((value: string) => {
    setFilters((prev) => ({ ...prev, search: value }));
  }, []);

  const setAreas = useCallback((values: string[]) => {
    setFilters((prev) => ({ ...prev, areas: values }));
  }, []);

  const setDomains = useCallback((values: string[]) => {
    setFilters((prev) => ({ ...prev, domains: values }));
  }, []);

  const setLabels = useCallback((values: string[]) => {
    setFilters((prev) => ({ ...prev, labels: values }));
  }, []);

  const setStates = useCallback((values: string[]) => {
    setFilters((prev) => ({ ...prev, states: values }));
  }, []);

  const clearAll = useCallback(() => {
    setFilters(initialFilters);
  }, []);

  const activeFilterCount = useMemo(() => {
    return (
      filters.areas.length +
      filters.domains.length +
      filters.labels.length +
      filters.states.length +
      (filters.search ? 1 : 0)
    );
  }, [filters]);

  return {
    filters,
    setSearch,
    setAreas,
    setDomains,
    setLabels,
    setStates,
    clearAll,
    activeFilterCount,
  };
}
