MyArtGallery
Interactive 3D art portfolio — Angular 17 · Three.js · GSAP · Spring Boot 3
Live: https://kellydev.io
Français · English
<!-- TODO: ajouter ici un GIF 5-10s de la scène 3D desktop -->
<!-- ![Desktop 3D scene](screenshots/desktop-3d-scene.gif) -->

Français
Présentation
MyArtGallery est un portfolio d'art dual-mode : scène 3D WebGL immersive sur desktop et iPad paysage, galerie 2D animée sur téléphone. Onze œuvres sont positionnées dans une scène Three.js explorée à la souris, avec des transitions personnalisées entre vue d'ensemble et vue détaillée de chaque œuvre.
Ce dépôt est la vitrine technique publique du projet. Le code source complet reste privé ; on trouve ici l'architecture, les décisions techniques et des extraits représentatifs.
Stack

Front — Angular 17, Three.js, GSAP, TypeScript
Back — Spring Boot 3, PostgreSQL, authentification JWT
Infra — Docker, reverse proxy avec CORS whitelist
Assets — GLB compressés (Draco + textures WebP), EXR pour l'environnement HDR

Challenges techniques résolus

Détection device fiable — desktop / tablette / téléphone, avec gestion d'iPadOS 13+ (masqué en Macintosh), Android tablette et orientation. Bascule entre scène 3D et galerie 2D sans recharger.
Pipeline de shaders custom pour les transitions image ↔ info d'œuvre (ShaderMaterial avec uniforms animés, offset et rotation par œuvre).
Optimisation mobile — NearestFilter, ombres désactivées, modèles GLB compressés Draco, textures WebP.
Refactor — 7 000 lignes du composant Scene3d découpées en helpers autonomes (navigation, artwork, loader, cursor, points, factories).
Sécurité — CORS whitelist, JWT, secrets externalisés, Dependabot.

Architecture
#mermaid-rt0{font-family:inherit;font-size:16px;fill:#E5E5E5;}@keyframes edge-animation-frame{from{stroke-dashoffset:0;}}@keyframes dash{to{stroke-dashoffset:0;}}#mermaid-rt0 .edge-animation-slow{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 50s linear infinite;stroke-linecap:round;}#mermaid-rt0 .edge-animation-fast{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 20s linear infinite;stroke-linecap:round;}#mermaid-rt0 .error-icon{fill:#CC785C;}#mermaid-rt0 .error-text{fill:#3387a3;stroke:#3387a3;}#mermaid-rt0 .edge-thickness-normal{stroke-width:1px;}#mermaid-rt0 .edge-thickness-thick{stroke-width:3.5px;}#mermaid-rt0 .edge-pattern-solid{stroke-dasharray:0;}#mermaid-rt0 .edge-thickness-invisible{stroke-width:0;fill:none;}#mermaid-rt0 .edge-pattern-dashed{stroke-dasharray:3;}#mermaid-rt0 .edge-pattern-dotted{stroke-dasharray:2;}#mermaid-rt0 .marker{fill:#A1A1A1;stroke:#A1A1A1;}#mermaid-rt0 .marker.cross{stroke:#A1A1A1;}#mermaid-rt0 svg{font-family:inherit;font-size:16px;}#mermaid-rt0 p{margin:0;}#mermaid-rt0 .label{font-family:inherit;color:#E5E5E5;}#mermaid-rt0 .cluster-label text{fill:#3387a3;}#mermaid-rt0 .cluster-label span{color:#3387a3;}#mermaid-rt0 .cluster-label span p{background-color:transparent;}#mermaid-rt0 .label text,#mermaid-rt0 span{fill:#E5E5E5;color:#E5E5E5;}#mermaid-rt0 .node rect,#mermaid-rt0 .node circle,#mermaid-rt0 .node ellipse,#mermaid-rt0 .node polygon,#mermaid-rt0 .node path{fill:transparent;stroke:#A1A1A1;stroke-width:1px;}#mermaid-rt0 .rough-node .label text,#mermaid-rt0 .node .label text,#mermaid-rt0 .image-shape .label,#mermaid-rt0 .icon-shape .label{text-anchor:middle;}#mermaid-rt0 .node .katex path{fill:#000;stroke:#000;stroke-width:1px;}#mermaid-rt0 .rough-node .label,#mermaid-rt0 .node .label,#mermaid-rt0 .image-shape .label,#mermaid-rt0 .icon-shape .label{text-align:center;}#mermaid-rt0 .node.clickable{cursor:pointer;}#mermaid-rt0 .root .anchor path{fill:#A1A1A1!important;stroke-width:0;stroke:#A1A1A1;}#mermaid-rt0 .arrowheadPath{fill:#0b0b0b;}#mermaid-rt0 .edgePath .path{stroke:#A1A1A1;stroke-width:2.0px;}#mermaid-rt0 .flowchart-link{stroke:#A1A1A1;fill:none;}#mermaid-rt0 .edgeLabel{background-color:transparent;text-align:center;}#mermaid-rt0 .edgeLabel p{background-color:transparent;}#mermaid-rt0 .edgeLabel rect{opacity:0.5;background-color:transparent;fill:transparent;}#mermaid-rt0 .labelBkg{background-color:rgba(0, 0, 0, 0.5);}#mermaid-rt0 .cluster rect{fill:#CC785C;stroke:hsl(15, 12.3364485981%, 48.0392156863%);stroke-width:1px;}#mermaid-rt0 .cluster text{fill:#3387a3;}#mermaid-rt0 .cluster span{color:#3387a3;}#mermaid-rt0 div.mermaidTooltip{position:absolute;text-align:center;max-width:200px;padding:2px;font-family:inherit;font-size:12px;background:#CC785C;border:1px solid hsl(15, 12.3364485981%, 48.0392156863%);border-radius:2px;pointer-events:none;z-index:100;}#mermaid-rt0 .flowchartTitleText{text-anchor:middle;font-size:18px;fill:#E5E5E5;}#mermaid-rt0 rect.text{fill:none;stroke-width:0;}#mermaid-rt0 .icon-shape,#mermaid-rt0 .image-shape{background-color:transparent;text-align:center;}#mermaid-rt0 .icon-shape p,#mermaid-rt0 .image-shape p{background-color:transparent;padding:2px;}#mermaid-rt0 .icon-shape rect,#mermaid-rt0 .image-shape rect{opacity:0.5;background-color:transparent;fill:transparent;}#mermaid-rt0 .label-icon{display:inline-block;height:1em;overflow:visible;vertical-align:-0.125em;}#mermaid-rt0 .node .label-icon path{fill:currentColor;stroke:revert;stroke-width:revert;}#mermaid-rt0 :root{--mermaid-font-family:inherit;}HTTPSJWTBrowserAngular 17Scene3d / MobileGallerySpring Boot 3REST APIPostgreSQL
Extraits de code
Voir code-samples/ — helpers extraits tels quels du projet, autonomes et documentés en français.
Pourquoi le repo principal est privé
Le code complet reste privé car il contient des œuvres originales et de la configuration spécifique à la production. Cette vitrine en présente l'architecture et des extraits représentatifs. La sécurité du projet repose sur CORS + JWT + secrets externalisés + Dependabot, indépendamment de la visibilité du repo — un repo privé n'est pas une stratégie de sécurité.

English
Overview
MyArtGallery is a dual-mode art portfolio: an immersive WebGL 3D scene on desktop and landscape iPad, and an animated 2D gallery on phones. Eleven artworks are placed in a Three.js scene explored with the mouse, with custom transitions between overview and artwork detail views.
This repo is the public technical showcase of the project. The full source remains private; you'll find architecture, technical decisions, and representative code samples here.
Stack

Frontend — Angular 17, Three.js, GSAP, TypeScript
Backend — Spring Boot 3, PostgreSQL, JWT authentication
Infra — Docker, reverse proxy with CORS whitelist
Assets — Compressed GLB (Draco + WebP textures), EXR for HDR environment

Technical highlights

Reliable device detection — desktop / tablet / phone, handling iPadOS 13+ (masked as Macintosh), Android tablets, and orientation. Switches between 3D scene and 2D gallery without a reload.
Custom shader pipeline for image ↔ artwork-info transitions (ShaderMaterial with animated uniforms, per-artwork offset and rotation).
Mobile optimization — NearestFilter, shadows disabled, Draco-compressed GLB, WebP textures.
Refactor — 7,000-line Scene3d component broken into standalone helpers (navigation, artwork, loader, cursor, points, factories).
Security — CORS whitelist, JWT, externalized secrets, Dependabot.

Architecture
See the Mermaid diagram in the Français section above.
Code samples
See code-samples/ — helpers extracted as-is from the project, standalone and documented in French.
Why is the main repo private?
The full source remains private because it contains original artworks and production-specific configuration. This showcase presents the architecture and representative excerpts. Security relies on CORS + JWT + externalized secrets + Dependabot, regardless of repo visibility — a private repo is not a security strategy.

License
MIT — see LICENSE.
