# Architecture and configuration

The generator copies instructions, blank project records, starter assets, shared native modules and selected optional sources. Runtime imports are explicit. The generic pages use semantic HTML, native CSS layers and vanilla JS. Astro consumes the same ESM content helpers. PHP consumes request-scoped native fields. Keep authoritative data in one system and map only approved fields to the view.

## Command contract

    node scripts/init-project.mjs TARGET STACK MODE [OPTIONS.json]

Stack is vanilla, astro or processwire. Modes are ai-first (default), greenfield, design-first and existing-website. Existing-website creates audit records without starter pages. The fourth argument requires an explicit mode. Read project/features.json for resolved values. Reject an existing destination.

|Key|Values and default|
|---|---|
|content|static for vanilla and Astro, cms for ProcessWire, cms-static for optional snapshot output|
|languages|Map of lowercase locale codes to labels, initially en ? English. Example {"hr":"Hrvatski","en":"English"}.|
|primary|Configured default code, initially en. Set explicitly for a different default.|
|editorial|simple by default. controlled selects the optional CMS policy.|
|admin|native ProcessWire administration only.|
|deployment|manual by default. hostinger enables dormant templates for static and cms-static only.|
|motion, gallery|Boolean switches, both false by default. Load matching vendor dependencies only where used.|

Configuration supplies integration choices. It does not publish languages or translate starter copy. Set document language, route strategy and publication rules in the actual renderer. Use UTF-8 JSON. Keep credentials outside project files.

## Public view

library/core/content.mjs accepts ordered records with id, path, title, description, lang and optional links to other stable IDs. Use group for translation families, article for article JSON-LD and index for per-route indexing. Validate the public subset and references before rendering. Keep industry types and facts in the project adapter. Supply an HTTPS origin. Follow agent-docs/seo.md for the environment and separate approval gates. The legacy live flag cannot authorise indexing. discovery returns crawler instructions, optional sitemap XML and a validated redirect map for host-specific installation. blocked takes bot identifiers, including AI crawlers. Robots rules do not provide access control.

Use intrinsic sizes and variants via responsive.mjs. Use enhanceVideo with a muted, controllable video and poster. For gallery.css and gallery.js use .gallery > .gallery__stage containing direct .gallery__slide children with sized images and a final hidden data-controls container with two labelled buttons. Native snap scrolling remains available before enhancement. Include meaningful alt text and captions. PhotoSwipe is separate. Its adapter emits gallery:ready after openingAnimationEnd. Preserve ordinary links and native keyboard handling.

## Motion

Load motion.css, optional synchronous boot.js and matching GSAP, ScrollTrigger and SplitText globals, then mountMotion(document, overrides). Call the returned disposer before replacing a view. Text measurement uses DOM Range before splitting, per-word x corrections, line checks, temporary dimensions, clipping tolerance and revert. Leave text visible on unsupported layouts. Keep nested interactive elements out of split headings. For data-motion="scale-reveal" supply one data-motion-target. Override scaleReveal.initialScale (0.7), mobileInitialScale (0.9), mobileMaxWidth (767), finalScale (1), start (top bottom), end (center center), scrub (true), ease and transformOrigin. Preserve reduced motion and responsive teardown. See library/README.md.

## Static boundary

See optional/README.md. Never let a browser read the repository, approval inputs or private originals. An approved static-only site can use deployment/static directly. Dynamic-only projects need neither export tooling nor a static deployment job.

## Safe configuration

Supply a plain JSON object with only the documented keys. All persisted values are public. Keep language labels short, human-readable and free of secrets. Unknown keys, non-boolean toggles, malformed maps and incompatible stack choices fail before destination creation. Never pass credentials as labels. Store secrets outside the project. Git exclusions are a second precaution and cannot remove previously tracked files.

CMS-static projects alone need the locked parser in library/export. Run npm ci --prefix library/export --ignore-scripts before preparing candidates. Cache packages ahead of offline work. Static-only and CMS-only generation does not install parser dependencies.