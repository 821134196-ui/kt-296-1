import * as THREE from 'three';
import type { Annotation, Tour, TourStep } from '../types/annotation';
import { useAnnotationStore, useSelectionStore } from '../store';
import { getOrganById } from '../data/organs';

class AnnotationManager {
  private labelSprites: Map<string, THREE.Sprite>;
  private leaderLines: Map<string, THREE.Line>;
  private activeTourListener: ((step: TourStep) => void) | null;

  constructor() {
    this.labelSprites = new Map();
    this.leaderLines = new Map();
    this.activeTourListener = null;
  }

  createAnnotation(
    organId: string,
    title: string,
    content: string,
    anchorPoint: [number, number, number]
  ): Annotation {
    return useAnnotationStore.getState().createAnnotation(
      organId,
      title,
      content,
      anchorPoint
    );
  }

  updateAnnotation(annotationId: string, updates: Partial<Annotation>): void {
    useAnnotationStore.getState().updateAnnotation(annotationId, updates);
    const annotation = this.getAnnotation(annotationId);
    if (annotation) {
      this.updateAnnotationVisuals(annotation);
    }
  }

  deleteAnnotation(annotationId: string): void {
    useAnnotationStore.getState().deleteAnnotation(annotationId);
    this.removeAnnotationVisuals(annotationId);
  }

  getAnnotation(annotationId: string): Annotation | undefined {
    return useAnnotationStore.getState().annotations.find(
      (a) => a.id === annotationId
    );
  }

  getAnnotations(): Annotation[] {
    return useAnnotationStore.getState().annotations;
  }

  getAnnotationsByOrgan(organId: string): Annotation[] {
    return useAnnotationStore.getState().getAnnotationsByOrgan(organId);
  }

  selectAnnotation(annotationId: string | null): void {
    useAnnotationStore.getState().selectAnnotation(annotationId);

    if (annotationId) {
      const annotation = this.getAnnotation(annotationId);
      if (annotation) {
        useSelectionStore.getState().selectOrgan(annotation.organId);
      }
    }
  }

  getSelectedAnnotation(): Annotation | undefined {
    const selectedId = useAnnotationStore.getState().selectedAnnotationId;
    return selectedId ? this.getAnnotation(selectedId) : undefined;
  }

  toggleShowAnnotations(): void {
    useAnnotationStore.getState().toggleShowAnnotations();
    this.updateAllVisualsVisibility();
  }

  toggleShowLeaderLines(): void {
    useAnnotationStore.getState().toggleShowLeaderLines();
    this.updateAllVisualsVisibility();
  }

  private createLabelSprite(annotation: Annotation): THREE.Sprite {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    canvas.width = 256;
    canvas.height = 64;

    context.fillStyle = 'rgba(10, 22, 40, 0.9)';
    context.strokeStyle = annotation.color;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(4, 4, 248, 56, 8);
    context.fill();
    context.stroke();

    context.fillStyle = '#ffffff';
    context.font = 'bold 14px "Noto Sans SC", sans-serif';
    context.fillText(annotation.title, 16, 28);

    context.fillStyle = '#8FA5C2';
    context.font = '11px "Noto Sans SC", sans-serif';
    context.fillText(annotation.content.substring(0, 30) + '...', 16, 48);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false
    });

    const sprite = new THREE.Sprite(material);
    sprite.position.set(...annotation.leaderLineEnd);
    sprite.scale.set(4, 1, 1);
    sprite.name = `annotationLabel_${annotation.id}`;
    sprite.userData = { annotationId: annotation.id, type: 'annotationLabel' };

    return sprite;
  }

  private createLeaderLine(annotation: Annotation): THREE.Line {
    const points = [
      new THREE.Vector3(...annotation.anchorPoint),
      new THREE.Vector3(...annotation.leaderLineEnd)
    ];

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: annotation.color,
      transparent: true,
      opacity: 0.8,
      linewidth: 2
    });

    const line = new THREE.Line(geometry, material);
    line.name = `leaderLine_${annotation.id}`;
    line.userData = { annotationId: annotation.id, type: 'leaderLine' };

    return line;
  }

  private updateAnnotationVisuals(annotation: Annotation): void {
    const label = this.labelSprites.get(annotation.id);
    if (label && label.material instanceof THREE.SpriteMaterial && label.material.map) {
      label.position.set(...annotation.leaderLineEnd);

      const canvas = label.material.map.image as HTMLCanvasElement;
      const context = canvas.getContext('2d')!;
      context.clearRect(0, 0, canvas.width, canvas.height);

      context.fillStyle = 'rgba(10, 22, 40, 0.9)';
      context.strokeStyle = annotation.color;
      context.lineWidth = 2;
      context.beginPath();
      context.roundRect(4, 4, 248, 56, 8);
      context.fill();
      context.stroke();

      context.fillStyle = '#ffffff';
      context.font = 'bold 14px "Noto Sans SC", sans-serif';
      context.fillText(annotation.title, 16, 28);

      context.fillStyle = '#8FA5C2';
      context.font = '11px "Noto Sans SC", sans-serif';
      context.fillText(annotation.content.substring(0, 30) + '...', 16, 48);

      label.material.map.needsUpdate = true;
    }

    const line = this.leaderLines.get(annotation.id);
    if (line) {
      const positions = line.geometry.attributes.position.array as Float32Array;
      positions[0] = annotation.anchorPoint[0];
      positions[1] = annotation.anchorPoint[1];
      positions[2] = annotation.anchorPoint[2];
      positions[3] = annotation.leaderLineEnd[0];
      positions[4] = annotation.leaderLineEnd[1];
      positions[5] = annotation.leaderLineEnd[2];
      line.geometry.attributes.position.needsUpdate = true;

      if (line.material instanceof THREE.LineBasicMaterial) {
        line.material.color.set(annotation.color);
      }
    }
  }

  private removeAnnotationVisuals(annotationId: string): void {
    const label = this.labelSprites.get(annotationId);
    if (label) {
      if (label.material instanceof THREE.SpriteMaterial && label.material.map) {
        label.material.map.dispose();
      }
      label.material instanceof THREE.Material && label.material.dispose();
      this.labelSprites.delete(annotationId);
    }

    const line = this.leaderLines.get(annotationId);
    if (line) {
      line.geometry.dispose();
      line.material instanceof THREE.Material && line.material.dispose();
      this.leaderLines.delete(annotationId);
    }
  }

  private updateAllVisualsVisibility(): void {
    const { showAnnotations, showLeaderLines } = useAnnotationStore.getState();

    this.labelSprites.forEach((sprite) => {
      sprite.visible = showAnnotations;
    });

    this.leaderLines.forEach((line) => {
      line.visible = showAnnotations && showLeaderLines;
    });
  }

  createVisualsForAnnotations(): THREE.Object3D[] {
    const objects: THREE.Object3D[] = [];
    const { showAnnotations, showLeaderLines } = useAnnotationStore.getState();
    const annotations = this.getAnnotations();

    annotations.forEach((annotation) => {
      if (!this.labelSprites.has(annotation.id)) {
        const label = this.createLabelSprite(annotation);
        label.visible = showAnnotations;
        this.labelSprites.set(annotation.id, label);
        objects.push(label);
      }

      if (!this.leaderLines.has(annotation.id)) {
        const line = this.createLeaderLine(annotation);
        line.visible = showAnnotations && showLeaderLines;
        this.leaderLines.set(annotation.id, line);
        objects.push(line);
      }
    });

    return objects;
  }

  createTour(
    title: string,
    description: string,
    steps: TourStep[]
  ): Tour {
    return useAnnotationStore.getState().createTour(title, description, steps);
  }

  getTours(): Tour[] {
    return useAnnotationStore.getState().tours;
  }

  getTour(tourId: string): Tour | undefined {
    return useAnnotationStore.getState().tours.find((t) => t.id === tourId);
  }

  playTour(tourId: string): void {
    useAnnotationStore.getState().playTour(tourId);
    this.notifyTourStep();
  }

  pauseTour(): void {
    useAnnotationStore.getState().pauseTour();
  }

  resumeTour(): void {
    useAnnotationStore.getState().resumeTour();
    this.notifyTourStep();
  }

  stopTour(): void {
    useAnnotationStore.getState().stopTour();
  }

  nextStep(): void {
    useAnnotationStore.getState().nextStep();
    this.notifyTourStep();
  }

  prevStep(): void {
    useAnnotationStore.getState().prevStep();
    this.notifyTourStep();
  }

  goToStep(stepIndex: number): void {
    useAnnotationStore.getState().goToStep(stepIndex);
    this.notifyTourStep();
  }

  setAutoPlay(autoPlay: boolean): void {
    useAnnotationStore.getState().setAutoPlay(autoPlay);
  }

  getCurrentTour(): Tour | undefined {
    const { tourId } = useAnnotationStore.getState().playback;
    return tourId ? this.getTour(tourId) : undefined;
  }

  getCurrentStep(): TourStep | undefined {
    const tour = this.getCurrentTour();
    const { currentStepIndex } = useAnnotationStore.getState().playback;
    return tour?.steps[currentStepIndex];
  }

  private notifyTourStep(): void {
    const step = this.getCurrentStep();
    if (step && this.activeTourListener) {
      this.activeTourListener(step);
    }

    const state = useAnnotationStore.getState().playback;
    if (state.isPlaying && state.autoPlay) {
      const tour = this.getCurrentTour();
      if (tour && state.currentStepIndex < tour.steps.length - 1) {
        const currentStep = tour.steps[state.currentStepIndex];
        setTimeout(() => {
          if (useAnnotationStore.getState().playback.isPlaying) {
            this.nextStep();
          }
        }, currentStep?.duration || 3000);
      } else if (tour && state.currentStepIndex >= tour.steps.length - 1) {
        setTimeout(() => {
          this.stopTour();
        }, 2000);
      }
    }
  }

  setTourListener(listener: (step: TourStep) => void): void {
    this.activeTourListener = listener;
  }

  removeTourListener(): void {
    this.activeTourListener = null;
  }

  updateLabels(camera: THREE.Camera): void {
    this.labelSprites.forEach((sprite, annotationId) => {
      const annotation = this.getAnnotation(annotationId);
      if (!annotation) return;

      const distance = camera.position.distanceTo(sprite.position);
      const scale = Math.max(1, distance * 0.02);
      sprite.scale.set(4 * scale, 1 * scale, 1);

      const organ = getOrganById(annotation.organId);
      if (organ) {
        const direction = new THREE.Vector3();
        sprite.getWorldPosition(direction);
        direction.sub(camera.position).normalize();

        const organCenter = new THREE.Vector3(
          (organ.boundingBox.min[0] + organ.boundingBox.max[0]) / 2,
          (organ.boundingBox.min[1] + organ.boundingBox.max[1]) / 2,
          (organ.boundingBox.min[2] + organ.boundingBox.max[2]) / 2
        );

        const raycaster = new THREE.Raycaster();
        raycaster.set(camera.position, direction);
        const distanceToSprite = camera.position.distanceTo(sprite.position);
        raycaster.far = distanceToSprite;
      }
    });
  }

  getVisualObjects(): THREE.Object3D[] {
    return [
      ...Array.from(this.labelSprites.values()),
      ...Array.from(this.leaderLines.values())
    ];
  }

  dispose(): void {
    this.labelSprites.forEach((sprite) => {
      if (sprite.material instanceof THREE.SpriteMaterial && sprite.material.map) {
        sprite.material.map.dispose();
      }
      sprite.material instanceof THREE.Material && sprite.material.dispose();
    });
    this.labelSprites.clear();

    this.leaderLines.forEach((line) => {
      line.geometry.dispose();
      line.material instanceof THREE.Material && line.material.dispose();
    });
    this.leaderLines.clear();

    this.activeTourListener = null;
  }

  updateAnnotationPosition(
    annotationId: string,
    anchorPoint: [number, number, number]
  ): void {
    const annotation = this.getAnnotation(annotationId);
    if (!annotation) return;

    const delta: [number, number, number] = [
      anchorPoint[0] - annotation.anchorPoint[0],
      anchorPoint[1] - annotation.anchorPoint[1],
      anchorPoint[2] - annotation.anchorPoint[2]
    ];

    const newLeaderLineEnd: [number, number, number] = [
      annotation.leaderLineEnd[0] + delta[0],
      annotation.leaderLineEnd[1] + delta[1],
      annotation.leaderLineEnd[2] + delta[2]
    ];

    this.updateAnnotation(annotationId, {
      anchorPoint,
      leaderLineEnd: newLeaderLineEnd
    });
  }

  exportAnnotations(): string {
    const annotations = this.getAnnotations();
    return JSON.stringify(annotations, null, 2);
  }

  importAnnotations(json: string): void {
    try {
      const annotations = JSON.parse(json) as Annotation[];
      annotations.forEach((annotation) => {
        const exists = this.getAnnotation(annotation.id);
        if (!exists) {
          this.createAnnotation(
            annotation.organId,
            annotation.title,
            annotation.content,
            annotation.anchorPoint
          );
        }
      });
    } catch (error) {
      console.error('Failed to import annotations:', error);
    }
  }
}

export const annotationManager = new AnnotationManager();
