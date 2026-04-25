/**
 * Helpers de navigation caméra.
 * Fonctions libres : pas d'état interne, tout est passé en paramètre.
 *
 * Le cœur de la navigation dans Scene3d est `animerCameraLerp` — une primitive
 * réutilisée par `animerCameraVersOeuvre` et `continuerQuitterVue` qui partagent
 * la même boucle requestAnimationFrame + lerp + easing.
 */

import * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/** Easing cubique : départ lent, milieu rapide, arrivée lente. */
export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Paramètres d'une animation de caméra par interpolation linéaire. */
export interface AnimerCameraLerpOptions {
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  /** Position de la caméra au début de l'animation. */
  positionDepart: THREE.Vector3;
  /** Target (point regardé) au début de l'animation. */
  targetDepart: THREE.Vector3;
  /** Position finale de la caméra. */
  positionFinale: THREE.Vector3;
  /** Target finale. */
  targetFinal: THREE.Vector3;
  /** Durée en millisecondes. */
  duree: number;
  /**
   * Callback appelé à chaque frame avec la progression [0..1].
   * Utile pour déclencher des transitions (ex: afficher les points à 85%).
   */
  onProgress?: (progress: number) => void;
  /** Callback appelé une fois l'animation terminée (progress === 1). */
  onComplete?: () => void;
}

/**
 * Anime la caméra de (positionDepart, targetDepart) vers (positionFinale, targetFinal)
 * en `duree` ms avec un easeInOutCubic.
 *
 * Rend la scène à chaque frame via `renderer.render(scene, camera)`.
 *
 * Attention : c'est au caller de gérer l'état d'animation
 * (controls.enabled, isAnimatingVersOeuvre, etc.) — cette fonction ne fait que
 * la boucle rAF + lerp + render.
 */
export function animerCameraLerp(options: AnimerCameraLerpOptions): void {
  const {
    camera,
    controls,
    renderer,
    scene,
    positionDepart,
    targetDepart,
    positionFinale,
    targetFinal,
    duree,
    onProgress,
    onComplete,
  } = options;

  const debut = Date.now();

  const animate = () => {
    const elapsed = Date.now() - debut;
    const progress = Math.min(elapsed / duree, 1);
    const eased = easeInOutCubic(progress);

    camera.position.lerpVectors(positionDepart, positionFinale, eased);
    controls.target.lerpVectors(targetDepart, targetFinal, eased);
    camera.lookAt(controls.target);
    controls.update();
    renderer.render(scene, camera);

    onProgress?.(progress);

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      onComplete?.();
    }
  };

  animate();
}
