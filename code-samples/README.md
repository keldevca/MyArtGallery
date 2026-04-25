# Code samples

> Helpers extraits tels quels du projet MyArtGallery.
> Document bilingue FR / EN.

[Français](#français) · [English](#english)

---

## Français

Ces fichiers sont des extraits du composant `Scene3d` (~7 000 lignes), découpés en helpers autonomes pour montrer le style de code et les choix techniques. Chaque helper est une fonction libre, sans état interne — tout est passé en paramètre.

| Fichier | Rôle |
|---|---|
| [`scene3d.navigation.ts`](scene3d.navigation.ts) | Animation caméra (`easeInOutCubic` + boucle rAF + lerp + render). Primitive réutilisée par toutes les transitions de caméra. |
| [`scene3d.artwork.ts`](scene3d.artwork.ts) | Système d'œuvre 3D : orientation auto du plan shader sur la face la plus fine de la mesh, création du `ShaderMaterial`, scroll automatique du panneau d'info. |
| [`scene3d.shaders.ts`](scene3d.shaders.ts) | Vertex shader (déformation par simplex noise 3D ou onde sinus selon `uIndex`) + fragment shader (transition entre deux textures pilotée par `uProg`, gestion du flip). |
| [`scene3d.loader.ts`](scene3d.loader.ts) | Chargement GLB (NearestFilter pixel-art + matériaux baked sRGB), calcul du pourcentage de chargement, animation de la wave de loading. |

### Dépendances

- `three` (Three.js)
- `gsap` (animations)
- TypeScript

`scene3d.artwork.ts` importe les shaders depuis `scene3d.shaders.ts` ; les autres fichiers sont strictement autonomes.

### Conventions

- Commentaires et noms en français.
- Fonctions exportées, pas de classe ni d'état module.
- Effets de bord (DOM, GSAP, Three.js scene) explicitement isolés et documentés.

---

## English

These files are excerpts from the `Scene3d` component (~7,000 lines), split into standalone helpers to showcase coding style and technical choices. Each helper is a free function with no internal state — everything is passed as a parameter.

| File | Role |
|---|---|
| [`scene3d.navigation.ts`](scene3d.navigation.ts) | Camera animation (`easeInOutCubic` + rAF loop + lerp + render). Primitive reused by every camera transition. |
| [`scene3d.artwork.ts`](scene3d.artwork.ts) | 3D artwork system: auto-orient the shader plane on the thinnest face of the mesh, create the `ShaderMaterial`, auto-scroll the info panel. |
| [`scene3d.shaders.ts`](scene3d.shaders.ts) | Vertex shader (3D simplex-noise displacement or sine wave depending on `uIndex`) + fragment shader (two-texture transition driven by `uProg`, with flip handling). |
| [`scene3d.loader.ts`](scene3d.loader.ts) | GLB loading (NearestFilter pixel-art + baked sRGB materials), loading-percentage computation, loading-wave animation. |

### Dependencies

- `three` (Three.js)
- `gsap` (animations)
- TypeScript

`scene3d.artwork.ts` imports shaders from `scene3d.shaders.ts`; the other files are strictly standalone.

### Conventions

- Comments and identifiers in French.
- Exported functions only — no classes, no module state.
- Side effects (DOM, GSAP, Three.js scene) explicitly isolated and documented.
