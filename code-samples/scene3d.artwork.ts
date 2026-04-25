/**
 * Helpers pour le système "shader d'oeuvre + boutons + scroll d'info".
 * Fonctions libres : pas d'état interne, tout est passé en paramètre.
 *
 * Ces helpers extraient les morceaux les plus réutilisables des méthodes
 * `creerShaderOeuvreAvecInfo`, `toggleArtworkAnimation`, `nettoyerOeuvrePrecedente`,
 * `reinitialiserBoutonsArtwork`, `demarrerScrollInfo` qui vivaient dans Scene3d.
 */

import * as THREE from 'three';
import { gsap } from 'gsap';
import {
  OEUVRE_TRANSITION_VERTEX_SHADER,
  OEUVRE_TRANSITION_FRAGMENT_SHADER,
} from './scene3d.shaders';

/** Orientation + dimensions d'un plan shader posé sur une oeuvre 3D. */
export interface OrientationPlanOeuvre {
  planeW: number;
  planeH: number;
  planeQuat: THREE.Quaternion;
  /** Petit décalage à appliquer le long de l'axe "devant la toile". */
  offset: THREE.Vector3;
}

/**
 * Détermine l'orientation/les dimensions d'un plan posé sur la face "la plus fine"
 * de la bounding box d'une oeuvre (celle par laquelle la toile est regardée).
 *
 * - Si X est la plus petite dim : rotation 90° autour de Y, plan = (Z, Y), offset = +X
 * - Si Z est la plus petite dim : pas de rotation,           plan = (X, Y), offset = +Z
 * - Sinon (Y le plus petit)    : rotation -90° autour de X,  plan = (X, Z), offset = +Y
 */
export function calculerOrientationPlanOeuvre(boxSize: THREE.Vector3): OrientationPlanOeuvre {
  const planeQuat = new THREE.Quaternion();
  const offset = new THREE.Vector3();
  let planeW: number;
  let planeH: number;

  if (boxSize.x <= boxSize.y && boxSize.x <= boxSize.z) {
    planeQuat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
    planeW = boxSize.z;
    planeH = boxSize.y;
    offset.set(0.02, 0, 0);
  } else if (boxSize.z <= boxSize.x && boxSize.z <= boxSize.y) {
    planeW = boxSize.x;
    planeH = boxSize.y;
    offset.set(0, 0, 0.02);
  } else {
    planeQuat.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
    planeW = boxSize.x;
    planeH = boxSize.z;
    offset.set(0, 0.02, 0);
  }

  return { planeW, planeH, planeQuat, offset };
}

/**
 * Crée le ShaderMaterial de transition image↔info d'une oeuvre.
 * `flip` inverse X dans le shader pour les positions ≥ 9 (face arrière du plan).
 */
export function creerShaderMaterialOeuvre(
  texture1: THREE.Texture,
  texture2: THREE.Texture,
  flip: boolean,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uCurrTex: { value: texture1 },
      uNextTex: { value: texture2 },
      uTime: { value: 0 },
      uProg: { value: 0 },
      uIndex: { value: 4 },
      uFlip: { value: flip ? 1.0 : 0.0 },
    },
    vertexShader: OEUVRE_TRANSITION_VERTEX_SHADER,
    fragmentShader: OEUVRE_TRANSITION_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
    depthTest: true,
  });
}

/**
 * Tue les tweens et réinitialise l'état visuel des boutons d'un système d'oeuvre.
 * Utilisé par `nettoyerOeuvrePrecedente` et `reinitialiserBoutonsArtwork` qui
 * partageaient jusqu'ici une boucle strictement identique.
 *
 * Accepte null dans le tableau pour simplifier l'appel :
 *   `nettoyerAnimationsBoutons([system.showButton, system.returnButton, ...])`
 */
export function nettoyerAnimationsBoutons(buttons: (THREE.Group | null)[]): void {
  buttons.forEach(btn => {
    if (!btn) return;
    const sp = btn.userData['iconSprite'] as THREE.Sprite | undefined;
    if (!sp) return;

    const spinObj = sp.userData['spinObj'];
    if (spinObj) gsap.killTweensOf(spinObj);
    gsap.killTweensOf(sp.material);
    gsap.killTweensOf(btn.position);
    gsap.killTweensOf(btn.scale);

    sp.visible = false;
    if (sp.material) sp.material.opacity = 0;
    btn.scale.setScalar(1);
  });
}

/** Paramètres pour l'animation de scroll du panneau d'info. */
export interface DemarrerScrollInfoOptions {
  /** Canvas contenant le fond + éléments statiques (titre, type, tech, label). */
  staticCanvas: HTMLCanvasElement;
  /** Canvas contenant les lignes de description (peut dépasser en hauteur). */
  descCanvas: HTMLCanvasElement;
  /** Canvas final composé qui alimente la texture. */
  viewportCanvas: HTMLCanvasElement;
  /** Texture Three.js à marquer needsUpdate à chaque frame. */
  texture: THREE.CanvasTexture;
  /** Y de début de la zone de scroll (fin de l'en-tête). */
  headerH: number;
  /** Y de fin de la zone de scroll. */
  clipY: number;
}

/**
 * Démarre l'animation de scroll du panneau d'info d'une oeuvre.
 * Retourne la Timeline GSAP (ou null si rien à scroller) pour que le caller
 * puisse la stocker et la killer quand l'oeuvre est quittée.
 *
 * Boucle : scroll vers le bas (vitesse ~70 px/s) → pause 2s → retour vers le haut
 * (courbe `power2.out`) → pause 2.5s → recommence.
 */
export function demarrerScrollInfoTexture(options: DemarrerScrollInfoOptions): gsap.core.Timeline | null {
  const { staticCanvas, descCanvas, viewportCanvas, texture, headerH, clipY } = options;

  const visH = clipY - headerH;
  const maxScroll = Math.max(0, descCanvas.height - visH);
  if (maxScroll <= 0) return null;

  const vCtx = viewportCanvas.getContext('2d');
  if (!vCtx) return null;

  const scrollObj = { y: 0 };

  // Remettre le viewport à la position 0 avant de démarrer
  vCtx.drawImage(staticCanvas, 0, 0);
  vCtx.save();
  vCtx.beginPath();
  vCtx.rect(0, headerH, 1024, visH);
  vCtx.clip();
  vCtx.drawImage(descCanvas, 0, 0, 1024, visH, 0, headerH, 1024, visH);
  vCtx.restore();
  texture.needsUpdate = true;

  const redraw = () => {
    // Fond + éléments statiques (titre, type, tech, label desc)
    vCtx.drawImage(staticCanvas, 0, 0);
    // Lignes de description clippées dans [headerH..clipY]
    vCtx.save();
    vCtx.beginPath();
    vCtx.rect(0, headerH, 1024, visH);
    vCtx.clip();
    vCtx.drawImage(descCanvas, 0, scrollObj.y, 1024, visH, 0, headerH, 1024, visH);
    vCtx.restore();
    texture.needsUpdate = true;
  };

  // Vitesse confortable : ~70px/s, pause 2.5s en haut, 2s en bas
  const scrollDuration = maxScroll / 70;

  const tl = gsap.timeline({ delay: 2, repeat: -1, repeatDelay: 0 });
  tl.to(scrollObj, {
    y: maxScroll,
    duration: scrollDuration,
    ease: 'power1.inOut',
    onUpdate: redraw,
  })
    .to(scrollObj, { y: maxScroll, duration: 2, ease: 'none' })
    .to(scrollObj, {
      y: 0,
      duration: scrollDuration * 0.65,
      ease: 'power2.out', // décélération douce → pas d'arrêt net
      onUpdate: redraw,
    })
    .to(scrollObj, { y: 0, duration: 2.5, ease: 'none' });

  return tl;
}
