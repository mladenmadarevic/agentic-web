# Reusable library — integration candidates
Actual Reviewed text, reveal, scale and settings code under motion/; explicit generic dispatcher, boot guard, gallery and overlay/Lenis adapters are new adaptations. No runtime is auto-loaded. Use native ESM and only selected modules. Install authorized GSAP 3.15.1, ScrollTrigger, SplitText (from same package), Lenis 1.3.30 / PhotoSwipe 5.4.4 only if required; check current versions/licenses and use local assets. Load GSAP globals before mountMotion; load boot synchronously in head only for intended text entrances, then call mountMotion promptly, even if runtime fails. Import motion.css. No dependency bundles included.
## Markup
- h1 data-motion="text-words" data-motion-immediate (hero only); text-lines/text-chars; no nested interactive descendants.
- img data-motion="image" data-motion-profile="staged"; optional stable ancestor data-motion-trigger-container; plain image is static. Do not stage LCP.
- figure data-motion="scale-reveal" containing exactly one data-motion-target visual; caption outside target.
- data-motion="group" with direct data-motion-item children. One property/target owner.
- article with multiple data-gallery grids and real links (width/height metadata); mountArticleGallery(article,{PhotoSwipeLightbox,pswpModule:()=>import(...),lock}); include vendor CSS and gallery.css only on article routes.
- createScrollLock shared by dialog/gallery and optional Lenis; use one instance; apply overflow lock CSS, preserve nested scrolling and native focus.
Settings are an optional editorial preset from a prior project, not universal creative defaults. The legacy image-mask candidate remains opt-in.
## Adapters
Vanilla: copy selected library modules into served assets and import via ES module. Astro: import from src and load browser scripts; dispose before page swaps. ProcessWire: render same hooks in escaped PHP partials, data from approved CMS; serve selected modules beneath site/templates/assets. Do not expose reference docs or archive publicly.
## QA
See VALIDATION.md at the framework root. Install only selected dependencies.
## Deployment candidates
 deployment/static contains opt-in static demo release config, GitHub Actions template and portable release scripts. Not public assets; read agent-docs/static-deployment.md. No automatic installation or CMS deployment.
