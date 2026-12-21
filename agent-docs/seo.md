# Seo

Plan intent and page mapping early. Use official Google Search Central guidance for claims; verify current docs when needed. For existing sites prioritize GSC query/page opportunities (positions 4–20, high impressions/low CTR), relevant internal links and existing content improvements. Record baseline and measurement dates; don't promise rankings. Check unique titles, descriptions, canonical, indexability, robots, sitemap, HTTP status, redirects, hreflang where applicable and truthful structured data. Verify rendered HTML and links; local signals only if relevant. Distinguish indexing eligibility from actual indexing; validate with Search Console after launch if access exists. Measure inquiries/conversions and search performance at 28/90 days.

## Environment policy

Use environment staging for access-controlled private previews. Require authentication at the server, disallow crawling, return noindex and omit XML. For a public demo set environment demo. Permit default crawling so search engines can read noindex. Return noindex, nofollow both in HTML and X-Robots-Tag and keep the sitemap absent. Configure product-specific crawler exclusions with blocked. No robots file is an access control.

Production indexing requires environment production, releaseApproved exactly true and releasedOrigin equal to the trusted HTTPS origin. Supply release settings independently of editorial input. The route also needs index true, public, published and approved status and draft false. Missing or unsupported environments fail closed. Reject redirects from an existing canonical route. Keep the delivery verifier independent.
