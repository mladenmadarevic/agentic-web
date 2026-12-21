# Release checks

From the extracted root run node qa/init.mjs, node qa/model.mjs and node qa/module-smoke.mjs. Use [the examples](examples/README.md) to create fresh build directories. Run php -l on generated PHP files and exercise the service template against an isolated CMS. Never provision a live database for QA.

For Chromium checks install Playwright, Chromium and axe-core separately in a disposable test environment. Run node qa/browser.mjs with the build directory or local CMS URL followed by each test path. See [coverage limits](KNOWN-LIMITATIONS.md).

## Showcase evidence

A separate English demonstration site passed hosted GitHub Actions validation and deployment on 21 December 2026. All 17 HTTPS routes returned 200 with self-canonicals and noindex. The deployed payload matched 212 validated files. Representative Chromium checks at 390 and 1440 CSS pixels covered motion, galleries and enquiry controls. This evidence belongs to the showcase only.
