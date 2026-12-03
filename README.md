# Pairing playground

[![Tests](https://github.com/themartec/pairing-playground/actions/workflows/tests.yml/badge.svg)](https://github.com/themartec/pairing-playground/actions/workflows/tests.yml)

## TL;DR

```sh
git clone git@github.com:themartec/pairing-playground.git
cd pairing-playground

nvm install         # or use the Node version in .nvmrc any other way
make                # show usage instructions
make full-check     # install, lint, typecheck and run all tests including E2E
```

`make` installs [pnpm](https://pnpm.io/) (the version pinned in
`package.json`) and the Playwright browser if they are missing.

to run the code

```sh
pnpm dev
open http://localhost:5173/
```

---

## Pairing Challenges

The idea is that the following challenges are done in a pairing session. There
are no "right" or "wrong" answers, there is only the ability to "share intent"
through design, communications and code. By all means take a look at them, but
there is no need to prepare for them in any way. The only thing to prepare is
that you can run the code and test suite as per the [TL;DR](#tldr). In the
pairing session we will see how well we can work through the problems in a
collaborative pairing session.

### Challenge I - accessibility

Bring in the challenge.

```sh
export VITE_CHALLENGE_ONE=1       # or enable it in .env file
```

Run and fix the tests.

```sh
pnpm test:a11y
# alternatively in watch mode
pnpm test a11y.test
```

The test failures are handy in providing links to more information on a11y.

### Challenge II - CSS styling

Bring in the challenge.

```sh
export VITE_CHALLENGE_TWO=1       # or enable it in .env file
pnpm dev
```

Two `400px` cards will appear on the page. Your aim is to:

- On desktop (≥768px), keep the two cards side by side and 400px wide.
- On mobile (<768px), stack the cards vertically and ensure they span the full
  width with appropriate spacing.

Challenges III to VII build on each other, all in
`src/components/LandingPage.tsx`. Commit as you go.

**NOTE:** restart `pnpm dev` after changing an `API_*` setting in `.env`. A
running server keeps the old value even after you comment it out.

### Challenge III - slow loading UX

Bring in the challenge.

```sh
export API_DELAY=2000             # or enable it in .env file
pnpm dev
```

Notice that pressing `submit` now takes 2 seconds to complete and the user has
no feedback about what is happening.

- Show the user that their submission is in progress
- Do you need to write any tests?

### Challenge IV - API errors

Builds on Challenge III.

```sh
export API_FAILURE_RATE=0.5       # or enable it in .env file
pnpm dev
```

Pressing `submit` will now fail around 50% of the time (the 0.5 RATE set in the
environment variable). Right now a failure is shown as if it were a normal
response.

- Inform the user that an error has occurred
- Make sure your feedback from Challenge III still behaves when it fails
- Do you need to write any tests?

### Challenge V - Error retries

Builds on Challenge IV, keep `API_FAILURE_RATE=0.5`.

Expand your code to always succeed through some kind of retry mechanism.

### Challenge VI - Architecture

Builds on Challenge IV.

Right now the form `POST`s to the local server at `/api/submit`. We will provide
you with an external `API` endpoint on the internet with the same contract.
Architect a solution that can use either:

- local `/api/submit`
- internet `https://some-url.com/api/submit`

### Challenge VII - Idempotency

Builds on Challenge V.

```sh
export API_LOST_RESPONSE_RATE=0.5 # or enable it in .env file
pnpm dev
```

Now the server saves around 50% of submissions but the response is lost on the
way back, so the client sees the same error as in Challenge IV. Submit a few
times and see what the server has stored:

```sh
open http://localhost:5173/api/submissions
```

- What happened, and why?
- Make sure a submission is only stored once, however many times it is retried

---

## Overview

This is a simple repo for a `NodeJS` project using `pnpm`. It has a frontend using `React`,
a backend using `Express` and runs on `vite`.

### Local development server

```sh
# run development server
pnpm dev

# open in browser
open http://localhost:5173/

# or curl the API
curl http://localhost:5173/api/health
curl http://localhost:5173/api/submissions   # everything submitted so far
```

### Developer tools

#### 1. Linting

using `ESLint`

```sh
pnpm lint
pnpm lint:fix
```

#### 2. Formatting

using `Prettier`

```sh
pnpm format
```

#### 3. Unit Testing

using `vitest`

```sh
pnpm test:unit
```

#### 4. a11y (Accessiblity) Testing

using `jest-axe`

```sh
pnpm test:a11y
```

#### 5. E2E (end-to-end) Testing

using `playwright`

```sh
pnpm test:e2e           # run the e2e test
pnpm test:e2e:ui        # open the Playwright UI
pnpm test:e2e:headed    # run e2e tests with headed browser
```

#### 6. Type checking

using `tsc`

```sh
pnpm typecheck
```

#### 7. Check

All of the above can be run with

```sh
make check          # excluding e2e tests
make full-check
```

This is what is run by the GitHub Actions.

#### 8. Styling

This repo uses `ant.design` https://ant.design/docs/react/introduce for
components and [Tailwind CSS](https://tailwindcss.com/) for styling. antd's
styles sit in their own CSS cascade layer (see `src/index.css`), so Tailwind
utility classes can override antd components.

## Setup

The full setup is documented here

- [docs/SETUP.md](docs/SETUP.md)
