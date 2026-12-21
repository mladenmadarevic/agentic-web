# Run the examples

Use Node 24, npm and PowerShell from the extracted framework root. Run each example separately. Use new sibling directories because the example overlay replaces starter files. For an empty project, run only the initializer and follow the generated AGENTS.md.

## Vanilla | Two-page studio

    node scripts/init-project.mjs ../Studio vanilla ai-first examples/vanilla.json
    Copy-Item examples/vanilla/* ../Studio -Recurse -Force
    Push-Location ../Studio
    npm install
    npm run build
    python -m http.server 8000 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:8000/ and follow the work link to /work/. Change a page entry in build.mjs and rebuild to see it in the output. Review GSAP terms before redistribution. Stop Python 3 with Ctrl+C and run Pop-Location.

## Astro | Journal and gallery

    node scripts/init-project.mjs ../Journal astro design-first examples/astro.json
    Copy-Item examples/astro/* ../Journal -Recurse -Force
    Push-Location ../Journal
    npm ci
    npm run build
    python -m http.server 8001 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:8001/blog/ and visit /blog/folds/. Open the gallery, wait for the transition, then try ArrowRight and Escape. Edit the pages under src/pages and rebuild. Keep the example lockfile. Stop the server and run Pop-Location.

## ProcessWire | Local service directory

    node scripts/init-project.mjs ../Services processwire ai-first examples/processwire.json
    Copy-Item examples/processwire/* ../Services -Recurse -Force
    php -l ../Services/bootstrap.php
    php -l ../Services/page.php

This scaffold needs a separate [ProcessWire installation](https://processwire.com/docs/start/install/). Use a blank, private test site at the web root with a dedicated database. The test baseline is ProcessWire 3.0.261 and PHP 8.2 with PDO MySQL and mbstring. Keep the scaffold outside the web root.

1. Read the [adapter guide](../adapters/processwire/README.md) and review model.php. Back up the disposable site before writing. The example creates multilingual fields and service pages.
2. From an authorised private ProcessWire CLI session with the CMS already bootstrapped and a verified superuser context, set AWF_DISPOSABLE=yes for that process and include Services/bootstrap.php by absolute path. It writes to the database. Restart the CLI session when requested and repeat until no new records or schema changes appear. Never expose this script over HTTP.
3. In the disposable site only, copy Services/adapters/processwire/Adapter.php to site/templates/. Copy Services/page.php to both home.php and studio_service.php there. Disable stock prepend and append for these templates. Set $config->projectOrigin to the trusted local origin without a trailing slash and $config->projectLanguage to 'en' in private site configuration.
4. In Pages, fill in the home title, studio_copy and search_summary. Review and publish Services and Contact only inside the private fixture. Leave Journal and incomplete translations unpublished. As a guest, check /, /services/ and /contact/ and confirm the draft is inaccessible. Edit the service text and reload to check the native editor workflow.

## Optional export fixture

Use examples/export.json in a separate ProcessWire scaffold for the controlled editorial and offline export options. Run npm ci --prefix library/export there. From the framework root run node qa/export.mjs http://127.0.0.1:PORT en / /services/ /contact/ with the actual isolated port. Test approvals are local only.

## Browser checks

Install Playwright, Chromium and axe-core separately in the test workspace. From the framework root run node qa/browser.mjs ../Studio/dist / /work/ or set QA_PHOTOSWIPE=1 and run node qa/browser.mjs ../Journal/dist / /blog/ /blog/folds/. See [validation](../VALIDATION.md).
