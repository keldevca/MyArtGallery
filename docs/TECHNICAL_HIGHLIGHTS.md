# Technical Highlights

> Problèmes techniques intéressants résolus pendant le développement de MyArtGallery.
> Document bilingue FR / EN.

---

## Français

### 1. Détection device robuste

**Problème.** Router entre scène 3D (lourde, WebGL) et galerie 2D (légère, GSAP) selon le device, sans faux positifs ni faux négatifs. Les pièges connus : iPadOS 13+ qui se présente en `Macintosh`, Android tablettes avec `Mobile` dans le user-agent, détection orientation vs taille d'écran.

**Solution.** Deux fonctions utilitaires séparées :

- `detectPhone()` → `iPhone|iPod|Android` **exclut** tout device de largeur > 500 px.
- `detectTablet()` → `iPad` + `iPadOS 13+` (Macintosh + `navigator.maxTouchPoints > 1`) + Android tablette.

La valeur `isMobile` est calculée **une seule fois** dans `ngOnInit` et ne change jamais. Les flags d'orientation (`isMobileLandscape`, `isTabletPortrait`) eux sont actualisés sur `resize` et `orientationchange`, ce qui permet l'overlay "rotate" sans recharger la scène.

### 2. Pipeline de shaders custom pour la transition d'œuvre

**Problème.** Chaque œuvre a besoin d'une transition fluide entre sa texture de présentation (poster) et sa texture d'information (détails, date, titre). Avec 11 œuvres sur des murs d'orientation différente (dont un "mur du fond"), impossible de hardcoder les offsets.

**Solution.** Un `ShaderMaterial` partagé avec :

- **Vertex shader** : déformation par simplex noise 3D (œuvres 1 à 3) ou onde sinus (œuvres 6+), orientation lue dans `OEUVRES_CONFIG` par position.
- **Fragment shader** : mélange entre `uCurrTex` et `uNextTex` piloté par `uProg` (animé à la GSAP), avec un flag `uFlip` pour les murs dont la normale est inversée.
- **Configuration par œuvre** dans `OEUVRES_CONFIG` : offset (décalage du plan par rapport à la mesh 3D), rotation, taille.

L'œuvre 3 a un mécanisme additionnel de *flip card* à deux textures, géré par un second `ShaderMaterial` animé indépendamment.

### 3. Stratégie mobile : remplacer la scène, pas la réduire

**Problème.** La scène 3D desktop (eau animée, environnement HDR, GLB multiples, shaders par œuvre) est intransportable sur téléphone. Réduire les assets ne suffit pas : il faut une autre expérience, et tenir la même ligne narrative que sur desktop.

**Solution.** Sur téléphone, le composant `MobileGallery` remplace entièrement `Scene3d` :

- **Vidéo d'intro** à la place de la scène animée (balcon, eau, mouettes).
- **Un seul GLB** (`cadres_mobile_compresser.glb`) pour les cadres, cloné dynamiquement pour chaque œuvre avec un matériau par instance et un cache de textures (`texCache`). Pas de 11 GLB à charger.
- **Vidéo par œuvre** en overlay plein écran (`artworkVideoEl`), chargée à la demande.
- **Réutilisation de la scène Three.js** entre les navigations — pas de re-création du renderer / de la scène entre les ouvertures de galerie.
- **Gestion de la perte de contexte WebGL** sur rotation d'écran iOS/Android, et **autoplay muted + reprise** sur `visibilitychange` / `pageshow` / `focus` pour survivre aux politiques Safari iOS.

### 4. Refactor : 7 000 lignes → helpers libres

**Problème.** `Scene3d` était un monolithe : détection device, chargement assets, animation caméra, gestion des shaders d'œuvre, overlays DOM, audio — tout mélangé. Difficile à tester, impossible à extraire.

**Solution.** Découpage en helpers **sans état interne** :

| Helper | Rôle | API type |
|---|---|---|
| `scene3d.navigation.ts` | Animation caméra (lerp + easing) | `animerCameraLerp(options)` |
| `scene3d.artwork.ts` | Shader d'œuvre + orientation plan | `creerShaderOeuvre(mesh, cfg)` |
| `scene3d.loader.ts` | Chargement GLB + progression | `chargerGLBNearest(url, cb)` |
| `scene3d.cursor.ts` | Curseur custom DOM | `mettreAJourCurseur(e)` |
| `scene3d.points.ts` | Bulles interactives | `afficherPoints(objs)` |
| `scene3d.factories.ts` | Création d'objets Three.js | `creerPointModerne(pos, n)` |
| `scene3d.shaders.ts` | Vertex + fragment GLSL | `OEUVRE_TRANSITION_*_SHADER` |
| `scene3d.audio.ts` | Ambiance sonore | `jouerMouetteAleatoire()` |

Chaque helper est publiable tel quel — voir `code-samples/`.

### 5. Approche sécurité

Authentification des routes sensibles, contrôle d'origine strict, secrets externalisés, suivi automatisé des dépendances, et vérifications avant toute publication. Les mécanismes exacts ne sont pas détaillés ici par choix.

Un repo privé **n'est pas** une stratégie de sécurité — la défense repose sur les mesures réellement mises en place, indépendamment de la visibilité du dépôt.

---

## English

### 1. Robust device detection

**Problem.** Route between 3D scene (heavy, WebGL) and 2D gallery (light, GSAP) per device, with no false positives or negatives. Known traps: iPadOS 13+ masquerading as `Macintosh`, Android tablets with `Mobile` in the user-agent, orientation vs screen size.

**Solution.** Two separate utility functions:

- `detectPhone()` → `iPhone|iPod|Android` **excluding** any device wider than 500 px.
- `detectTablet()` → `iPad` + `iPadOS 13+` (Macintosh + `navigator.maxTouchPoints > 1`) + Android tablet.

`isMobile` is computed **once** in `ngOnInit` and never changes. Orientation flags (`isMobileLandscape`, `isTabletPortrait`) are refreshed on `resize` and `orientationchange`, enabling the "rotate" overlay without reloading the scene.

### 2. Custom shader pipeline for artwork transitions

**Problem.** Each artwork needs a smooth transition between its poster texture and its info texture (details, date, title). With 11 artworks on walls with different orientations (including a "back wall"), hardcoded offsets aren't viable.

**Solution.** A shared `ShaderMaterial` with:

- **Vertex shader**: 3D simplex-noise displacement (artworks 1–3) or sine wave (artworks 6+), orientation read from `OEUVRES_CONFIG` per position.
- **Fragment shader**: blend between `uCurrTex` and `uNextTex` driven by `uProg` (animated with GSAP), plus a `uFlip` flag for walls with inverted normals.
- **Per-artwork config** in `OEUVRES_CONFIG`: offset (plane displacement vs the 3D mesh), rotation, size.

Artwork 3 has an extra two-texture *flip card* mechanism, handled by a second independently animated `ShaderMaterial`.

### 3. Mobile strategy: replace the scene, don't shrink it

**Problem.** The desktop 3D scene (animated water, HDR environment, multiple GLBs, per-artwork shaders) simply can't ship to phones. Shrinking assets isn't enough — the mobile experience needs a different architecture while keeping the same narrative thread as desktop.

**Solution.** On phones, `MobileGallery` fully replaces `Scene3d`:

- **Intro video** instead of the animated scene (balcony, water, seagulls).
- **A single GLB** (`cadres_mobile_compresser.glb`) for the frames, cloned dynamically per artwork with a per-instance material and a texture cache (`texCache`). No 11-GLB load.
- **Per-artwork video** in a full-screen overlay (`artworkVideoEl`), loaded on demand.
- **Three.js scene reuse** between navigations — the renderer / scene are not re-created each time the gallery is opened.
- **WebGL context-loss handling** on iOS/Android screen rotation, and **muted autoplay + resume** on `visibilitychange` / `pageshow` / `focus` to survive Safari iOS policies.

### 4. Refactor: 7,000 lines → free helpers

**Problem.** `Scene3d` was a monolith: device detection, asset loading, camera animation, artwork shader management, DOM overlays, audio — all mixed together. Hard to test, impossible to extract.

**Solution.** Split into **stateless** helpers:

| Helper | Role | Example API |
|---|---|---|
| `scene3d.navigation.ts` | Camera animation (lerp + easing) | `animerCameraLerp(options)` |
| `scene3d.artwork.ts` | Artwork shader + plane orientation | `creerShaderOeuvre(mesh, cfg)` |
| `scene3d.loader.ts` | GLB loading + progress | `chargerGLBNearest(url, cb)` |
| `scene3d.cursor.ts` | Custom DOM cursor | `mettreAJourCurseur(e)` |
| `scene3d.points.ts` | Interactive bubbles | `afficherPoints(objs)` |
| `scene3d.factories.ts` | Three.js object creation | `creerPointModerne(pos, n)` |
| `scene3d.shaders.ts` | Vertex + fragment GLSL | `OEUVRE_TRANSITION_*_SHADER` |
| `scene3d.audio.ts` | Ambient sound | `jouerMouetteAleatoire()` |

Each helper is publishable as-is — see `code-samples/`.

### 5. Security approach

Authentication on sensitive routes, strict origin control, externalized secrets, automated dependency monitoring, and pre-publication checks. Exact mechanisms are intentionally not detailed here.

A private repo is **not** a security strategy — defense relies on the actual measures in place, regardless of repo visibility.
