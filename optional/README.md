# Optional capabilities



## AdminPageTree (separate module)

AdminPageTree adds a searchable, hierarchical Pages view to ProcessWire. It is optional and separately maintained. No source, ZIP or download is provided here. Leave the admin option set to native. If you obtain a separately licensed release, follow that release's compatibility, installation and removal instructions on a test site. No example requires it.

## Controlled editorial policy

Only editorial=controlled copies controlled/Review.php. Simple mode uses native editing. Review::transition is a pure policy for save, approve, apply and discard. Keep the database and preview controller site-specific. Store one private row per source and locale, lock it, compare the token and digest of source, references, media and translations. Bind the real authenticated actor, native CSRF and a server-side permission callback. Never take role claims from POST. Allowlist and validate text fields before saving. Keep the original unchanged during preview. Exclude working rows from all guest selectors, navigation, sitemaps and export. Use secure media records for drafts.

Persist transitions, reviewer, immutable audit entry and the approved source update atomically where possible. Refresh the revision and invalidate approvals after any dependency change. Roll back DB writes and restore media from backup on failure. Reject stale or replayed apply. The adapter does not supply storage, controllers or approval UI. Do not enable controlled editing until integration tests pass. No automatic production authorization.

## Optional offline export and delivery

Build an explicit public projection via Export::collect or equivalent. Apply locale, guest, draft, approval and visibility decisions on the server. Resolve assets against trusted media IDs. Allowlist every rendered field, URL and asset before calling candidate(rows, assets, config) in library/export/snapshot.mjs. Config includes languages and an explicit locales array. Each approved asset needs path, bytes and the same eligibility flags as pages. Preserve ordered arrays. Only the demo noindex contract ships. Keep candidate bytes and sha256 outside public output. A reviewer must independently approve the exact digest in a protected policy file with approved true. Never derive that grant from an editor save.

Run node library/export/build.mjs snapshot.json approval.json asset-root NEW_OUTPUT offline. Checksums bind HTML and assets. Failed builds leave a partial directory separate from prior output. Quarantine partials, verify the approved inventory, retain the previous deployment SHA and archive and rehearse rollback. Protect policy and verifier changes separately. This is digest pinning, not cryptographic signing.

For optional GitHub Actions and Hostinger use library/deployment/static/README.md. Start disabled. Set repository, origin, exact isolated subfolder, routes, asset roots and noindex policy. Implement the fail-closed build-and-qa adapter for this project. Configure protected deployment permissions. Validate only, archive and inspect the validated payload, back up host-specific state, require explicit deployment approval, then smoke-test the live marker and pages. Roll back to a known ancestor by approved action. No delivery on CMS save.

## Snapshot requirements


In CMS-static projects install with npm ci --prefix library/export --ignore-scripts. Run node qa/snapshot-negative.mjs. Candidates are parsed as HTML documents. Supply exactly one robots meta in the document head with noindex. The delivery validator separately requires nofollow for the demo. Supply config.origin for absolute references. Local src, srcset, poster, resource links, style URLs and social media references must resolve to approved paths even if page assets are omitted. Use simple srcsets. Runtime-generated URLs and dependencies inside external files need separate build checks. Use only reviewed trusted HTML. This check is not sanitization.
