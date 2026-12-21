# Contributing

Open an issue describing the problem, stack and expected behaviour. Use synthetic examples. Never post credentials, private URLs, client files or database exports. Report sensitive issues privately to the maintainer before public disclosure.

Start from main and submit a focused pull request. Preserve optional feature boundaries. Discuss new dependencies or changes to release policy first. Include a regression test, update affected guides and record the operating system and runtime versions.

Run these from the framework root with Node 24 in a disposable checkout.

    node qa/init.mjs
    node qa/model.mjs
    node qa/module-smoke.mjs

For stack or browser changes, follow [Validation](VALIDATION.md) and list checks passed, failed or unavailable. Use isolated fixtures and never trigger a live deployment for a contribution.

Submit only material you can license under MIT. Document third-party provenance and retain all required notices.