# Deployment

Require explicit approval for production. Record host, environment, backup/rollback plan, build artifact, configuration and migration steps. Verify staging, secrets, TLS, redirects, forms, consent/analytics and indexability. Never deploy from a dirty tree without understanding changes; no destructive command without approval. After authorized deployment smoke-test live routes and conversion, verify robots/sitemap and record release version. If rollback is needed follow approved procedure. Monitor errors, analytics and GSC when access exists; record limitations. Never claim deployment or monitoring happened without evidence.

For static demos use the optional static-deployment.md module and record the initial automatic redeploy test. Keep generated production distinct from source. For indexable clients/ProcessWire, create a separate deployment contract; never bypass demo noindex to launch a client.
