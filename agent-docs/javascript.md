# Javascript

Use ES modules and small feature-specific functions; progressive enhancement and native browser APIs first. Bind behavior through data-js hooks. Guard missing nodes, avoid duplicate listeners, clean up observers and event handlers if views reinitialize. Use accessible state updates and keyboard interaction. Handle network errors, loading and empty states. Validate server-side as well as client-side; never trust HTML strings or put secrets in browser code. Add dependencies only with approval. Test no-JS baseline where appropriate.

Use bounded readiness, partial-init rollback and idempotent disposers. For scroll locks use composable owner tokens; releasing one must not resume background while another holds lock. Optional feature failure must not block core navigation or forms.
