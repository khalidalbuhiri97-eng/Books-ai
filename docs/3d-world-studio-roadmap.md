# Books·AI — 3D World Studio Conversion Plan

## Product direction

Evolve the existing PDF flipbook application into a document + immersive 3D creation environment. Preserve the reader as a first-class workspace instead of deleting it.

Visual direction: two coordinated modes:
- **Realistic**: physically plausible materials, soft lighting, shadows, depth and spatial composition.
- **Futuristic**: restrained neon accents, luminous outlines, dark spatial canvas and glass-like controls.

## Existing capabilities to preserve

- PDF.js document loading and text extraction.
- Page-flip interaction powered by `page-flip`.
- Single/double-page modes, responsive layout and fullscreen reading.
- Search, outline/table of contents, bookmarks and thumbnails.
- Print/export, zoom, keyboard navigation and paper sound.
- React component and Web Component entry points.

## Delivered in phase 1

- New 3D World Studio view accessible from the main navigation.
- Interactive geometric scene with cube, sphere and pyramid representations.
- Pointer/touch drag rotation, rotation sliders and scale control.
- Local image import and a perspective gallery of floating image panels.
- Responsive workspace, fullscreen stage and reduced-motion support.
- Uploaded image files remain local in the browser; object URLs are cleaned up.

**Implementation note:** this first scene uses CSS 3D transforms and perspective. It is an interactive 3D-styled foundation, not yet a WebGL scene graph or a WebXR headset experience. The visual sphere is shaded with CSS rather than a physically tessellated mesh.

## Phase 2 — real 3D engine

- Introduce Three.js with React Three Fiber (or a dedicated Three.js canvas) after updating and validating the dependency lockfile.
- Replace CSS-only geometry with actual indexed meshes and PBR materials.
- Add orbit/pan/zoom camera controls, grid/axes, transform gizmos, object selection and property inspector.
- Add GLB/glTF import/export, material controls, lighting presets and scene serialization.
- Render uploaded images as textured planes; distinguish these from generated image-to-3D assets.

## Phase 3 — immersive and VR

- Add capability detection for WebXR and secure-context requirements.
- Implement a WebGL renderer and immersive-vr session only on supported browsers/headsets.
- Keep a high-quality desktop/mobile fallback for browsers without WebXR.
- Add spatial navigation, controller input and accessible non-VR controls.

## Phase 4 — integrate documents and assets

- Bring PDF pages into the 3D space as book objects, wall-mounted pages or reading kiosks.
- Preserve the existing dedicated flipbook reader for detailed reading and accessibility.
- Add scene collections, save/load and optional cloud sync only after defining authentication, storage and privacy requirements.

## Audit findings to address

1. AI provider API keys are currently stored in browser `localStorage` and used client-side. This exposes user keys to scripts running in the page. Move provider calls behind a server-side API or edge function; never use a public client environment variable for a secret.
2. The PDF URL retry path uses a public CORS proxy. Avoid routing private documents through a third-party proxy; show a clear CORS error or use a controlled, consent-based backend proxy.
3. Large PDF workloads need continued profiling on low-memory mobile devices, including cancellation of pending renders and cleanup of canvases.
4. The repository contains both a React reader and a separate legacy vanilla implementation. Keep one canonical app entry point and avoid feature drift between the two.

## Validation still required

- Run `npm ci`, `npm run build` and test the production preview.
- Test mobile touch interaction, orientation changes, fullscreen behavior and large image/PDF memory usage.
- Validate Web Component lifecycle and library build independently from the app build.
- Run accessibility checks for keyboard navigation, labels, focus and reduced motion.
- Test actual WebXR only after the WebGL engine phase is implemented.

## Security review update

During the follow-up audit, two existing workflows (`.github/workflows/repo-health.yml` and `.github/workflows/security-audit.yml`) were found to transmit repository scan output and Git history to an unrelated external IP address. The `repo-health` workflow also attempted to create a private Gist using the workflow token as a fallback. Both workflows have been removed from this feature branch.

The NPM and GitHub Packages publishing workflows were reviewed separately; they publish only on release/manual dispatch or main-branch package changes and do not contain the same external data-transmission behavior.

**Important:** the unsafe workflow files remain on the default branch until this pull request (or an equivalent security change) is merged. Review workflow run history on the default branch and rotate/revoke any repository secrets or tokens that may have been exposed to those workflows. Do not assume deleting the workflow from this branch reverses any previous disclosure.
