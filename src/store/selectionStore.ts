import { create } from 'zustand';
import type { Organ } from '../types/organ';
import { getOrganById, searchOrgans } from '../data/organs';

interface SelectionState {
  selectedOrganId: string | null;
  highlightedOrganIds: string[];
  hoveredOrganId: string | null;
  searchQuery: string;
  searchResults: Organ[];
  showInfoCard: boolean;
  adjacentHighlighted: boolean;
}

interface SelectionActions {
  selectOrgan: (organId: string | null) => void;
  deselectOrgan: () => void;
  highlightOrgan: (organId: string, temporary?: boolean) => void;
  unhighlightOrgan: (organId: string) => void;
  clearHighlights: () => void;
  setHoveredOrgan: (organId: string | null) => void;
  setSearchQuery: (query: string) => void;
  performSearch: (query: string) => void;
  clearSearch: () => void;
  setShowInfoCard: (show: boolean) => void;
  toggleAdjacentHighlighted: () => void;
  focusAndSelectOrgan: (organId: string) => void;
  getSelectedOrgan: () => Organ | undefined;
}

export const useSelectionStore = create<SelectionState & SelectionActions>((set, get) => ({
  selectedOrganId: null,
  highlightedOrganIds: [],
  hoveredOrganId: null,
  searchQuery: '',
  searchResults: [],
  showInfoCard: false,
  adjacentHighlighted: true,

  selectOrgan: (organId) => {
    if (organId && get().adjacentHighlighted) {
      const organ = getOrganById(organId);
      if (organ) {
        set({
          selectedOrganId: organId,
          highlightedOrganIds: [organId, ...organ.adjacentOrgans.filter(id => getOrganById(id))],
          showInfoCard: true
        });
        return;
      }
    }
    set({
      selectedOrganId: organId,
      highlightedOrganIds: organId ? [organId] : [],
      showInfoCard: !!organId
    });
  },

  deselectOrgan: () =>
    set({
      selectedOrganId: null,
      highlightedOrganIds: [],
      showInfoCard: false
    }),

  highlightOrgan: (organId, temporary = false) =>
    set((state) => ({
      highlightedOrganIds: temporary
        ? [...state.highlightedOrganIds, organId]
        : [organId]
    })),

  unhighlightOrgan: (organId) =>
    set((state) => ({
      highlightedOrganIds: state.highlightedOrganIds.filter((id) => id !== organId)
    })),

  clearHighlights: () =>
    set({ highlightedOrganIds: [] }),

  setHoveredOrgan: (organId) =>
    set({ hoveredOrganId: organId }),

  setSearchQuery: (query) =>
    set({ searchQuery: query }),

  performSearch: (query) => {
    const results = searchOrgans(query);
    set({
      searchQuery: query,
      searchResults: results
    });
  },

  clearSearch: () =>
    set({
      searchQuery: '',
      searchResults: []
    }),

  setShowInfoCard: (show) =>
    set({ showInfoCard: show }),

  toggleAdjacentHighlighted: () =>
    set((state) => ({
      adjacentHighlighted: !state.adjacentHighlighted
    })),

  focusAndSelectOrgan: (organId) => {
    const organ = getOrganById(organId);
    if (organ) {
      get().selectOrgan(organId);
    }
  },

  getSelectedOrgan: () => {
    const { selectedOrganId } = get();
    return selectedOrganId ? getOrganById(selectedOrganId) : undefined;
  }
}));
