![UI Forge](docs/banner.svg)

# <img src="docs/logo.svg" width="32" alt=""> UI Forge

**Adil Tawfik** · Omnia School of Business and Technology

UI Forge is a software engineering project for finding, adapting and exporting interface designs. Search for a component in French, try a different layout in Flutter, then open your saved design in the React library. Web and mobile use the same PHP accounts, permissions and MySQL records.

[Installation](#run-the-public-edition) · [Screenshots](#screenshots) · [ML results](#search-quality) · [Deployment](deploy/README.md) · [Credits](NOTICES.md)

## Live demo

[Website](https://uiforge.belgiumcentral.cloudapp.azure.com/) · [Flutter Web](https://uiforge.belgiumcentral.cloudapp.azure.com/mobile/) · [UI Forge Agent](https://uiforge.belgiumcentral.cloudapp.azure.com/studio) · [Web administration](https://uiforge.belgiumcentral.cloudapp.azure.com/admin) · [Mobile administration](https://uiforge.belgiumcentral.cloudapp.azure.com/mobile/?admin=1)

This student demonstration runs on Azure while credits last. The public gallery is available without an account. Studio and mobile require sign-in. Administrative access is restricted to a verified owner. Sign-in integrations and email delivery are being commissioned. Live payments are disabled. Use the local edition for tests with fictional data.

**Local links after installation**

[Web](http://127.0.0.1:3097/) · [Mobile](http://127.0.0.1:3097/mobile/) · [UI Forge Agent](http://127.0.0.1:3097/studio) · [Admin](http://127.0.0.1:3097/admin) · [Mobile admin](http://127.0.0.1:3097/mobile/?admin=1)

## What you can try

- **Web** — Browse React components and 2D and 3D templates. Preview the interaction, inspect available code, copy it or download a project ZIP.
- **Flutter** — Explore 40 templates and 60 components. Adjust styles, save favorites and collections, and send a design to the desktop library.
- **UI Forge Agent** — Search the catalogue, import files, edit projects, preview supported markup in a restricted frame, save versions and export ZIPs. Generation is disabled by default. Optional server-side Gemini support uses the catalogue as context. The three lifetime free responses are shared between clients. Local searches and failed generations do not count.
- **Administration** — Server-authorized dashboards manage visibility, users and usage. There is no default administrator. The public build disables real payments.

Commercial project sources are excluded. Locked entries demonstrate access controls. This edition uses original abstract illustrations and an independent example for the Apex export. It does not contain customer accounts, commercial archives or credentials.

## Screenshots

Captured in Chrome from this edition with an isolated sample account and external AI disabled.

![React component library](docs/library.png)

| Flutter Web | UI Forge Agent |
| --- | --- |
| <img width="245" alt="Mobile template browser" src="docs/mobile.png"> | <img width="720" alt="Project workspace and composer" src="docs/agent.png"> |

## Architecture

React, Vite and Three.js serve the browser library. Flutter Web runs at `/mobile/`. The PHP router handles sessions, CSRF, authorization, files and OAuth callbacks. MySQL stores the catalogue, favorites, projects and usage. A Python classifier ranks six component categories. The retrieval layer combines text matching and optional 384-dimensional MiniLM vectors. Only authorized catalogue entries can provide context to the server-side generation client.

| Directory | Contents |
| --- | --- |
| frontend | React application, editor, 3D scenes and browser tests |
| mobile | Flutter sources, Flutter Web runner, example catalogue and widget tests |
| backend | PHP router, authentication, exports, account services and agent |
| database | Empty schema, reference catalogue and migrations |
| machine-learning | Training data, model, evaluation and local workers |
| tests, deploy | Integration checks and hosting templates |

## Run the public edition

Use Flutter 3.24.4 with Dart 3.5, Docker Engine with Compose v2, Bash and OpenSSL. On a clean checkout, run the following from the repository root.

```sh
git clone https://github.com/adiltaoufik200623-dotcom/UI-Forge.git
cd UI-Forge
bash deploy/demo.sh
```

The script generates a local database password in an ignored directory and builds Flutter Web. Compose starts MySQL, PHP with the compiled web app and the search service. Use the loopback links above. Register with a fictional address ending in `.invalid`. To verify your own local test account, open the latest verification link from the private development outbox on your computer. Never share it.

```sh
docker compose --env-file deploy/secrets/demo.env exec app tail -1 backend/var/testing/outbox.jsonl
docker compose --env-file deploy/secrets/demo.env down
```

The second command stops the demo and preserves volumes. Keep the testing server on loopback. The test outbox contains temporary links. Use [the manual setup](deploy/README.md) to run without Docker. Native platform projects are excluded from this web distribution. No cloud account is needed for the local catalogue.

## Search quality

The CSV has 1,200 labeled descriptions, three columns and 1,016 unique normalized descriptions. The evaluation groups normalized descriptions to keep duplicates together. A TF-IDF model using unigrams and bigrams feeds a logistic regression classifier.

| Measure | Result |
| --- | ---: |
| Training rows | 961 |
| Held-out rows | 239 |
| Top-1 accuracy | 87.87% |
| Categories | 6 |
| Top-three probability checks against scikit-learn | 1,200 / 1,200 |

The last row measures implementation agreement, not accuracy. The categories are button, card, form, modal, navigation and table. The result describes one grouped split of this dataset. Reproduce it with Python 3.12.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r machine-learning/requirements.txt
.venv/bin/python -B machine-learning/verify.py
```

## Verification

```sh
python3 tests/public-release.py
(cd frontend && npm ci && npm run build)
(cd mobile && flutter pub get && flutter analyze && flutter test)
php tests/production.php
```

Install Composer dependencies first for PHP tests. The [workflow](.github/workflows/ci.yml) also checks the release and browser flows. On the reference Intel Mac, the public sources passed Flutter analysis, 111 Flutter tests, React and Flutter Web builds and the 100 mobile ZIP checks. Payment and OAuth fixtures simulate provider responses. No merchant transaction is required.

## Privacy and contributions

Use synthetic accounts and files for development. Keep all provider keys on the server. Report security issues privately and omit real data, screenshots of account settings and credentials from issues. See [third-party notices](NOTICES.md) before redistributing any portion of the project.
