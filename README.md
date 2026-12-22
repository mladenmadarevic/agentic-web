# Agentic Web Framework 1.4.1

Plan a site with a short visitor walkthrough, build a working page and record what the owner approved. The kit combines editable project documents, stack-specific starters and checks you can run before a release.

[Explore the Marea Living showcase](https://marea-living.mladenmadarevic.com/) for an example of the design workflow. It is a fictional accommodation demo. Its photography, content, branding and hosting setup are outside this distribution.

## Quick start

Use Node.js 24 and npm. Extract the archive and open a terminal in the folder containing AGENTS.md. Choose one command and an unused destination.

```sh
node scripts/init-project.mjs ../Studio vanilla ai-first examples/vanilla.json
node scripts/init-project.mjs ../Journal astro design-first examples/astro.json
node scripts/init-project.mjs ../Services processwire ai-first examples/processwire.json
```

Open the new folder. Read AGENTS.md and project/status.md. The initializer writes a scaffold only. It never installs dependencies, creates a database or publishes a website.

## Run an example

For a working example use a disposable destination. After the first command above, run these commands from the kit root in PowerShell.

```powershell
Copy-Item examples/vanilla/* ../Studio -Recurse
Set-Location ../Studio
npm install
npm run build
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8000/ and stop the server with Ctrl+C. Python 3 is only needed for this preview command.

| Stack | Example | Requirements |
| --- | --- | --- |
| Vanilla | Two static pages with optional motion | Node 24, npm and separately installed GSAP |
| Astro | Three routes with a gallery | Node 24 and npm ci using the example lockfile |
| ProcessWire | A service site with native administration | Separate local CMS, PHP and database. Test baseline ProcessWire 3.0.261 and PHP 8.2 |

Follow [example setup](examples/README.md) for all stacks. Review the [CMS adapter](adapters/processwire/README.md) before provisioning an isolated test installation.

## Review and use

Read the [architecture](ARCHITECTURE.md), [workflow](agent-docs/workflow.md), [options](optional/README.md), [validation](VALIDATION.md), [limitations](KNOWN-LIMITATIONS.md) and [changes](CHANGELOG.md). See [contributing](CONTRIBUTING.md) for test expectations.

## Optional administration

[AdminPageTree](optional/README.md) is a separate ProcessWire module. The framework uses the native Pages screen and ships no module code or installer.

## Acknowledgements

The initial exploration of agentic web design was inspired by [Kevin Geary's work](https://github.com/kevingeary/gearyco-agentic-web-design). This framework has since evolved into a custom workflow built around Vanilla HTML, CSS, JavaScript, GSAP, Astro and ProcessWire.

## Licence

The original framework is free to use under the [MIT licence](LICENSE). Keep the [third-party notices](NOTICES.md) with redistributed material. The showcase and separately distributed modules are outside this grant.
