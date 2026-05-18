# MyArtGallery | [Nominated on Awwwards](https://www.awwwards.com/sites/my-art-gallery-portfolio)

**Interactive 3D art portfolio** — Angular 17 · Three.js · GSAP · Spring Boot 3

Live: **<https://kellydev.io>**

[Français](#français) · [English](#english)

<!-- TODO: ajouter ici un GIF 5-10s de la scène 3D desktop -->
<!-- ![Desktop 3D scene](screenshots/desktop-3d-scene.gif) -->

---

## Français

### Présentation

MyArtGallery est un portfolio d'art *dual-mode* : scène 3D WebGL immersive sur desktop et iPad paysage, galerie 2D animée sur téléphone. Onze œuvres sont positionnées dans une scène Three.js explorée à la souris, avec des transitions personnalisées entre vue d'ensemble et vue détaillée de chaque œuvre.

Ce dépôt est la **vitrine technique publique** du projet. Le code source complet reste privé ; on trouve ici l'architecture, les décisions techniques et des extraits représentatifs.

### Stack

- **Front** — Angular 17, Three.js, GSAP, TypeScript
- **Back** — Spring Boot 3, PostgreSQL
- **Infra** — Docker, reverse proxy
- **Assets** — GLB compressés (Draco + textures WebP), EXR pour l'environnement HDR

### Challenges techniques résolus

- **Détection device fiable** — desktop / tablette / téléphone, avec gestion d'iPadOS 13+ (masqué en Macintosh), Android tablette et orientation. Bascule entre scène 3D et galerie 2D sans recharger.
- **Pipeline de shaders custom** pour les transitions image ↔ info d'œuvre (`ShaderMaterial` avec uniforms animés, offset et rotation par œuvre).
- **Stratégie mobile** — remplacement complet de la scène 3D par une vidéo d'intro + un seul GLB (cadres) cloné pour chaque œuvre, plus vidéo par œuvre en overlay. Gestion de la perte de contexte WebGL et politiques d'autoplay Safari iOS.
- **Refactor** — 7 000 lignes du composant `Scene3d` découpées en helpers autonomes (`navigation`, `artwork`, `loader`, `cursor`, `points`, `factories`).
- **Sécurité** — approche standard (authentification, contrôle d'origine, secrets hors dépôt, suivi des dépendances) ; détails non publiés.

### Architecture

```mermaid
graph LR
  B[Browser] --> A[Angular 17<br/>Scene3d / MobileGallery]
  A -->|HTTPS| API[Spring Boot 3<br/>REST API]
  API --> DB[(PostgreSQL)]
  API -. auth .-> A
```

### Extraits de code

Voir `code-samples/` — helpers extraits tels quels du projet, autonomes et documentés en français.

### Pourquoi le repo principal est privé

Le code complet reste privé car il contient des œuvres originales et de la configuration spécifique à la production. Cette vitrine en présente l'architecture et des extraits représentatifs. Un repo privé n'est pas une stratégie de sécurité — la défense repose sur les mesures réellement mises en place, indépendamment de la visibilité du dépôt.

---

## English

### Overview

MyArtGallery is a *dual-mode* art portfolio: an immersive WebGL 3D scene on desktop and landscape iPad, and an animated 2D gallery on phones. Eleven artworks are placed in a Three.js scene explored with the mouse, with custom transitions between overview and artwork detail views.

This repo is the **public technical showcase** of the project. The full source remains private; you'll find architecture, technical decisions, and representative code samples here.

### Stack

- **Frontend** — Angular 17, Three.js, GSAP, TypeScript
- **Backend** — Spring Boot 3, PostgreSQL
- **Infra** — Docker, reverse proxy
- **Assets** — Compressed GLB (Draco + WebP textures), EXR for HDR environment

### Technical highlights

- **Reliable device detection** — desktop / tablet / phone, handling iPadOS 13+ (masked as Macintosh), Android tablets, and orientation. Switches between 3D scene and 2D gallery without a reload.
- **Custom shader pipeline** for image ↔ artwork-info transitions (`ShaderMaterial` with animated uniforms, per-artwork offset and rotation).
- **Mobile strategy** — the desktop 3D scene is fully replaced by an intro video + a single GLB (frames) cloned per artwork, plus a per-artwork video overlay. Handles WebGL context loss and Safari iOS autoplay policies.
- **Refactor** — 7,000-line `Scene3d` component broken into standalone helpers (`navigation`, `artwork`, `loader`, `cursor`, `points`, `factories`).
- **Security** — standard approach (authentication, origin control, off-repo secrets, dependency monitoring); details not published.

### Architecture

See the Mermaid diagram in the Français section above.

### Code samples

See `code-samples/` — helpers extracted as-is from the project, standalone and documented in French.

### Why is the main repo private?

The full source remains private because it contains original artworks and production-specific configuration. This showcase presents the architecture and representative excerpts. A private repo is not a security strategy — defense relies on the actual measures in place, regardless of repo visibility.

---

## License

MIT — see [LICENSE](LICENSE).
