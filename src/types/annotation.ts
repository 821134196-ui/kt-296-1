export interface Annotation {
  id: string;
  organId: string;
  title: string;
  content: string;
  tip?: string;
  anchorPoint: [number, number, number];
  leaderLineEnd: [number, number, number];
  color: string;
  author: 'teacher' | 'student' | 'system';
  createdAt: number;
  updatedAt: number;
  tags?: string[];
}

export interface TourStep {
  id: string;
  annotationId?: string;
  title: string;
  description: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  duration: number;
  highlightOrgans: string[];
  showOrgans: string[];
  hideOrgans: string[];
  narration?: string;
  waitForUser?: boolean;
}

export interface Tour {
  id: string;
  title: string;
  description: string;
  coverImage?: string;
  steps: TourStep[];
  author: string;
  createdAt: number;
  updatedAt: number;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedDuration: number;
  tags: string[];
}

export interface TourPlaybackState {
  tourId: string | null;
  currentStepIndex: number;
  isPlaying: boolean;
  isPaused: boolean;
  stepStartTime: number;
  autoPlay: boolean;
}

export interface LeaderLine {
  id: string;
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  width: number;
  dashArray?: number[];
}
