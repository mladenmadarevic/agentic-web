# Hostinger

For Hostinger verify actual plan, runtime versions, SSH/SFTP and root/domain mapping; no assumption of access. Stage under separate subdomain/path, backup DB/assets/config and verify rollback. Use private repo and secrets in CI; exclude DB, secrets, uploads from code sync, never delete live content. Static Astro build deploy dist only; PHP deployment preserve CMS writable paths. Use manual or authorized GitHub Actions with explicit environment approval; never deploy by default. Smoke test HTTPS, routes, forms, index controls, redirects and assets. Keep demos noindex.

Static demo: see static-deployment.md. Verify exact custom child root, create backup outside public_html, select production branch, source ./, auto-deployment on; prove new release marker through a second approved GitHub run with live-check. hPanel may show the parent domain: never use the default parent root for the demo.
