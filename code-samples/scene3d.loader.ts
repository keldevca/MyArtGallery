/**
 * Helpers de chargement (GLB + barre de progression).
 * Fonctions libres : pas d'état interne, tout est passé en paramètre.
 *
 * Les fonctions `chargerGLB*` retournent uniquement les objets Three.js chargés.
 * C'est au caller d'ajouter le modèle à la scène, incrémenter les compteurs,
 * et déclencher les post-traitements spécifiques (points, visibilité, etc.).
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { gsap } from 'gsap';

/**
 * Résultat d'un chargement GLB "nearest filter" (pixel-art).
 * `oeuvres` liste les meshes dont le matériau d'origine avait une texture.
 */
export interface ChargementGLBNearestResult {
  model: THREE.Group;
  oeuvres: THREE.Mesh[];
}

/**
 * Charge un GLB et convertit chaque mesh texturé en MeshBasicMaterial
 * avec filtrage NearestFilter (rendu pixel-art).
 * La Promise résout même en cas d'erreur (on ne bloque jamais le chargement).
 *
 * @param gltfLoader instance partagée (pour bénéficier du DRACOLoader configuré)
 * @param glbPath chemin du fichier .glb
 * @param position position du modèle dans la scène
 * @param isMobile désactive `castShadow` sur mobile (coût GPU)
 * @param onError callback optionnel pour logger l'erreur côté caller
 */
export function chargerGLBNearestFilter(
  gltfLoader: GLTFLoader,
  glbPath: string,
  position: THREE.Vector3,
  isMobile: boolean,
  onError?: (err: unknown) => void,
): Promise<ChargementGLBNearestResult | null> {
  return new Promise((resolve) => {
    gltfLoader.load(
      glbPath,
      (gltf) => {
        const model = gltf.scene;
        model.position.copy(position);
        const oeuvres: THREE.Mesh[] = [];

        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const originalMaterial = mesh.material as THREE.MeshStandardMaterial;

            if (originalMaterial && originalMaterial.map) {
              const clonedTexture = originalMaterial.map.clone();
              clonedTexture.minFilter = THREE.NearestFilter;
              clonedTexture.magFilter = THREE.NearestFilter;
              clonedTexture.needsUpdate = true;
              const pixelMaterial = new THREE.MeshBasicMaterial({
                map: clonedTexture,
              });
              mesh.material = pixelMaterial;
              oeuvres.push(mesh);
            }
            mesh.castShadow = !isMobile;
            mesh.receiveShadow = false;
          }
        });

        resolve({ model, oeuvres });
      },
      undefined,
      (error) => {
        onError?.(error);
        resolve(null);
      },
    );
  });
}

/**
 * Charge un GLB en conservant les matériaux "baked" (MeshBasicMaterial + sRGB).
 * Utilisé pour les décors dont l'éclairage est déjà cuit dans la texture.
 */
export function chargerGLBMateriauInterne(
  gltfLoader: GLTFLoader,
  glbPath: string,
  position: THREE.Vector3,
  isMobile: boolean,
  onError?: (err: unknown) => void,
): Promise<THREE.Group | null> {
  return new Promise((resolve) => {
    gltfLoader.load(
      glbPath,
      (gltf) => {
        const model = gltf.scene;
        model.position.copy(position);
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const originalMaterial = mesh.material as THREE.MeshStandardMaterial;
            if (originalMaterial && originalMaterial.map) {
              const clonedTexture = originalMaterial.map.clone();
              clonedTexture.colorSpace = THREE.SRGBColorSpace;
              clonedTexture.needsUpdate = true;
              const bakedMaterial = new THREE.MeshBasicMaterial({
                map: clonedTexture,
              });
              mesh.material = bakedMaterial;
            }
            mesh.castShadow = !isMobile;
            mesh.receiveShadow = false;
          }
        });
        resolve(model);
      },
      undefined,
      (error) => {
        onError?.(error);
        resolve(null);
      },
    );
  });
}

/**
 * Calcule le pourcentage de chargement (0..99, jamais 100 avant finalisation).
 *
 * Sur desktop on ajoute 1 au total pour prendre en compte l'EXR du ciel.
 * Sur mobile le ciel est traité différemment (pas dans le compteur).
 */
export function calculerPourcentageChargement(
  objetsCharges: number,
  totalObjets: number,
  cielCharge: boolean,
  isMobile: boolean,
): number {
  const totalItems = isMobile ? totalObjets : totalObjets + 1;
  if (totalItems <= 0) return 0;
  const loadedItems = objetsCharges + (cielCharge ? 1 : 0);
  return Math.min(99, Math.floor((loadedItems / totalItems) * 100));
}

/**
 * Anime la hauteur de la wave de chargement (#loadingWave).
 * Pure side-effect DOM + GSAP : no-op si l'élément n'existe pas.
 */
export function animerWaveChargement(pourcentage: number, duration = 2.5): void {
  const waveElement = document.getElementById('loadingWave');
  if (!waveElement) return;
  gsap.to(waveElement, {
    '--loading-progress-height': `${pourcentage}%`,
    duration,
    ease: 'sine.inOut',
    overwrite: true,
  });
}

/**
 * Anime la wave jusqu'à 100% avec une courbe "premium" puis enchaîne
 * sur les callbacks de finalisation (calculs lourds, puis intro).
 *
 * - 2.5s de montée sur `power2.inOut`
 * - 0.5s de pause visuelle
 * - onCalculsLourds() pendant que l'écran est encore opaque
 * - 1.5s de stabilisation (laisse respirer le CPU)
 * - onLancerIntro()
 *
 * Si l'élément #loadingWave n'existe pas, les deux callbacks sont appelés
 * immédiatement et séquentiellement.
 */
export function animerFinalisationWave(
  onCalculsLourds: () => void,
  onLancerIntro: () => void,
): void {
  const waveElement = document.getElementById('loadingWave');

  if (!waveElement) {
    onCalculsLourds();
    onLancerIntro();
    return;
  }

  gsap.to(waveElement, {
    '--loading-progress-height': '100%',
    duration: 2.5,
    ease: 'power2.inOut',
    overwrite: true,
    onComplete: () => {
      setTimeout(() => {
        onCalculsLourds();
        setTimeout(() => {
          onLancerIntro();
        }, 1500);
      }, 500);
    },
  });
}
