# Kids Book Explorer

[![CI](https://github.com/hassenkhrouf/kids-book-explorer-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/hassenkhrouf/kids-book-explorer-frontend/actions/workflows/ci.yml)
![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)
![Playwright](https://img.shields.io/badge/E2E-Playwright-2EAD33?logo=playwright&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

A kid-friendly book library built with Angular standalone components: browse a
catalogue, filter by category, search by title, read a story in a paginated
reader, and add new books.

**Live demo:** https://kids-book-explorer-frontend.vercel.app

![Home](docs/screenshots/home.jpeg)

## Why this project exists

It started as the frontend of a full-stack Spring Boot project. The backend ran
on a free tier that disappeared, which would normally leave a portfolio demo
dead. Instead of hiding that, the app treats the API as optional: every request
falls back to a bundled catalogue, and books added by visitors are kept in
`localStorage`.

That decision is the interesting part of the project — a demo that still works
when its backend is gone, without lying about it in the UI.

## Architecture

```mermaid
flowchart TD
  A[Angular 21 SPA<br/>standalone components] --> B{BookService}
  B -->|GET /api/books| C[Spring Boot API]
  C -->|reachable| D[(PostgreSQL)]
  B -->|request fails| E[Bundled seed catalogue]
  E --> F[localStorage]
  F -->|new books| E
```

`BookService` is the only place that knows about the network. Components
subscribe to observables and never see whether the data came from HTTP or from
the local catalogue.

| Route | Component | Purpose |
| --- | --- | --- |
| `/` | `Home` | Book grid, search, pagination, add-book form |
| `/categories` | `Categories` | Filter by Adventure, Fairy Tales, Education |
| `/reader/:id` | `Reader` | Paginated story view |
| `**` | `NotFound` | Friendly 404 |

## Screens

| Categories | Reader |
| --- | --- |
| ![Categories](docs/screenshots/categories.jpeg) | ![Reader](docs/screenshots/reader.jpeg) |

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Angular 21, standalone components, signals-free RxJS state |
| Language | TypeScript 5.9 (strict) |
| Styling | SCSS, responsive grid, CSS-only decorations |
| Unit tests | Vitest via `@angular/build` (25 tests) |
| E2E tests | Playwright against the production build (7 tests) |
| CI | GitHub Actions: build, unit tests, E2E |
| Hosting | Vercel |

## Tests

```bash
npm run test:ci   # 25 unit tests
npm run e2e       # 7 end-to-end tests (builds nothing; serves dist/)
```

The unit suite covers the parts where bugs actually hide: the API-to-local
fallback, search and category filtering, pagination maths, reader page bounds,
form validation and the 404 route.

| Suite | What it protects |
| --- | --- |
| `book.service.spec` | Remote catalogue, offline fallback, search, category filter, save + persist, unknown id |
| `home.spec` | Empty state, pagination maths, search reset |
| `reader.spec` | Page bounds and page counter |
| `categories.spec` | Category filtering and clearing the filter |
| `add-book-form.spec` | Invalid form rejection, valid submit, form reset |
| `app.spec`, `not-found.spec` | Shell navigation and 404 route |

The Playwright suite runs the real production bundle behind a static server, so
it exercises the same artefact Vercel serves:

| Scenario | Assertion |
| --- | --- |
| Home | Six seeded cards, no pager for a single page |
| Search | Narrows to one card, hides the pager |
| Empty search | Shows the empty state |
| Categories | Every visible card belongs to the selected category |
| Reader | Opens the book and moves forward/back between pages |
| Add book | Saves, survives a reload, appears in search |
| Unknown route | Renders the 404 page |

## Engineering decisions

- **The API is optional by design.** `catchError` in `BookService` swaps a failed
  request for the seed catalogue, so a dead backend degrades instead of breaking.
- **One source of truth for persistence.** Added books are written to
  `localStorage` only through `BookService`, so the fallback and the UI cannot
  drift apart.
- **State is derived, not duplicated.** `Home` combines a search term and a
  reload counter into one stream; there is no manual "loading" flag to forget.
- **E2E runs the production build.** Testing `ng serve` would hide build-time
  problems; the Playwright config serves `dist/` instead.
- **Tests are part of CI, not an afterthought.** The badge reflects a workflow
  that builds, unit-tests and browser-tests every push.

## Local setup

```bash
npm install
npm start        # http://localhost:4200, proxies /api to localhost:8080
```

The app works without a backend: if `/api` is unreachable it uses the bundled
catalogue.

### Scripts

| Script | Description |
| --- | --- |
| `npm start` | Dev server with API proxy |
| `npm run build` | Production build into `dist/` |
| `npm run test:ci` | Unit tests, single run |
| `npm run e2e` | Playwright suite against `dist/` |

## API contract

When a backend is available it should expose:

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/books` | Full catalogue |
| GET | `/api/books/:id` | One book |
| GET | `/api/books/search?keyword=` | Search by title or description |
| GET | `/api/books/category/:category` | Filter by category |
| POST | `/api/books` | Create a book |

## License

[MIT](LICENSE)
