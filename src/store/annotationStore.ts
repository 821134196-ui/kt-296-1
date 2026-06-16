import { create } from 'zustand';
import type { Annotation, Tour, TourPlaybackState } from '../types/annotation';
import { PRESET_ANNOTATIONS, PRESET_TOURS } from '../data/annotations';

interface AnnotationState {
  annotations: Annotation[];
  tours: Tour[];
  playback: TourPlaybackState;
  showAnnotations: boolean;
  showLeaderLines: boolean;
  editingAnnotationId: string | null;
  creatingAnnotation: boolean;
  selectedAnnotationId: string | null;
}

interface AnnotationActions {
  createAnnotation: (organId: string, title: string, content: string, anchorPoint: [number, number, number]) => Annotation;
  updateAnnotation: (annotationId: string, updates: Partial<Annotation>) => void;
  deleteAnnotation: (annotationId: string) => void;
  selectAnnotation: (annotationId: string | null) => void;
  setEditingAnnotation: (annotationId: string | null) => void;
  setCreatingAnnotation: (creating: boolean) => void;
  toggleShowAnnotations: () => void;
  toggleShowLeaderLines: () => void;
  createTour: (title: string, description: string, steps: Tour['steps']) => Tour;
  updateTour: (tourId: string, updates: Partial<Tour>) => void;
  deleteTour: (tourId: string) => void;
  playTour: (tourId: string) => void;
  pauseTour: () => void;
  resumeTour: () => void;
  stopTour: () => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (stepIndex: number) => void;
  setAutoPlay: (autoPlay: boolean) => void;
  getAnnotationsByOrgan: (organId: string) => Annotation[];
}

export const useAnnotationStore = create<AnnotationState & AnnotationActions>((set, get) => ({
  annotations: [...PRESET_ANNOTATIONS],
  tours: [...PRESET_TOURS],
  playback: {
    tourId: null,
    currentStepIndex: 0,
    isPlaying: false,
    isPaused: false,
    stepStartTime: 0,
    autoPlay: true
  },
  showAnnotations: true,
  showLeaderLines: true,
  editingAnnotationId: null,
  creatingAnnotation: false,
  selectedAnnotationId: null,

  createAnnotation: (organId, title, content, anchorPoint) => {
    const newAnnotation: Annotation = {
      id: `anno-${Date.now()}`,
      organId,
      title,
      content,
      anchorPoint,
      leaderLineEnd: [anchorPoint[0] + 30, anchorPoint[1] + 30, anchorPoint[2] + 30],
      color: '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'),
      author: 'teacher',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    set((state) => ({
      annotations: [...state.annotations, newAnnotation],
      creatingAnnotation: false
    }));
    return newAnnotation;
  },

  updateAnnotation: (annotationId, updates) =>
    set((state) => ({
      annotations: state.annotations.map((a) =>
        a.id === annotationId
          ? { ...a, ...updates, updatedAt: Date.now() }
          : a
      )
    })),

  deleteAnnotation: (annotationId) =>
    set((state) => ({
      annotations: state.annotations.filter((a) => a.id !== annotationId),
      editingAnnotationId: state.editingAnnotationId === annotationId ? null : state.editingAnnotationId,
      selectedAnnotationId: state.selectedAnnotationId === annotationId ? null : state.selectedAnnotationId
    })),

  selectAnnotation: (annotationId) =>
    set({ selectedAnnotationId: annotationId }),

  setEditingAnnotation: (annotationId) =>
    set({ editingAnnotationId: annotationId }),

  setCreatingAnnotation: (creating) =>
    set({ creatingAnnotation: creating }),

  toggleShowAnnotations: () =>
    set((state) => ({ showAnnotations: !state.showAnnotations })),

  toggleShowLeaderLines: () =>
    set((state) => ({ showLeaderLines: !state.showLeaderLines })),

  createTour: (title, description, steps) => {
    const newTour: Tour = {
      id: `tour-${Date.now()}`,
      title,
      description,
      steps,
      author: 'user',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      category: '自定义',
      difficulty: 'intermediate',
      estimatedDuration: steps.reduce((acc, s) => acc + s.duration, 0) / 1000,
      tags: []
    };
    set((state) => ({
      tours: [...state.tours, newTour]
    }));
    return newTour;
  },

  updateTour: (tourId, updates) =>
    set((state) => ({
      tours: state.tours.map((t) =>
        t.id === tourId
          ? { ...t, ...updates, updatedAt: Date.now() }
          : t
      )
    })),

  deleteTour: (tourId) =>
    set((state) => ({
      tours: state.tours.filter((t) => t.id !== tourId)
    })),

  playTour: (tourId) => {
    const tour = get().tours.find((t) => t.id === tourId);
    if (tour && tour.steps.length > 0) {
      set({
        playback: {
          tourId,
          currentStepIndex: 0,
          isPlaying: true,
          isPaused: false,
          stepStartTime: Date.now(),
          autoPlay: true
        }
      });
    }
  },

  pauseTour: () =>
    set((state) => ({
      playback: { ...state.playback, isPaused: true, isPlaying: false }
    })),

  resumeTour: () =>
    set((state) => ({
      playback: {
        ...state.playback,
        isPaused: false,
        isPlaying: true,
        stepStartTime: Date.now()
      }
    })),

  stopTour: () =>
    set({
      playback: {
        tourId: null,
        currentStepIndex: 0,
        isPlaying: false,
        isPaused: false,
        stepStartTime: 0,
        autoPlay: true
      }
    }),

  nextStep: () =>
    set((state) => {
      const tour = state.tours.find((t) => t.id === state.playback.tourId);
      if (!tour) return state;
      const nextIndex = Math.min(
        state.playback.currentStepIndex + 1,
        tour.steps.length - 1
      );
      const isPlaying = nextIndex < tour.steps.length - 1 || state.playback.autoPlay;
      return {
        playback: {
          ...state.playback,
          currentStepIndex: nextIndex,
          stepStartTime: Date.now(),
          isPlaying
        }
      };
    }),

  prevStep: () =>
    set((state) => ({
      playback: {
        ...state.playback,
        currentStepIndex: Math.max(0, state.playback.currentStepIndex - 1),
        stepStartTime: Date.now(),
        isPlaying: false
      }
    })),

  goToStep: (stepIndex) =>
    set((state) => ({
      playback: {
        ...state.playback,
        currentStepIndex: stepIndex,
        stepStartTime: Date.now(),
        isPlaying: false
      }
    })),

  setAutoPlay: (autoPlay) =>
    set((state) => ({
      playback: { ...state.playback, autoPlay }
    })),

  getAnnotationsByOrgan: (organId) =>
    get().annotations.filter((a) => a.organId === organId)
}));
