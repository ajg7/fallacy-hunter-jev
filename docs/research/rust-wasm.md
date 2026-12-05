# Rust/WASM for Fallacy Hunter: research (post-MVP, research only)

Goals: portfolio, learning Rust, game-core speed. Target: WASM in the browser (React 19 + Vite 8 client).
Marked [verified] = page fetched this session. [knowledge] = from prior knowledge, not re-checked.

## 1. WASM approaches, ranked

1. **wasm-bindgen CLI or wasm-pack, `--target web`, plain Vite import (no plugin).** Output is an ES module with a default `init()` that fetches the `.wasm` file. Vite serves it as an asset (`new URL(..., import.meta.url)` / `?url`). This has the fewest moving parts and works on Vite 8. A dev.to Vite+React Game of Life guide uses `--target web` and says it chose web on purpose rather than bundler [verified].
   - Vitest: in jsdom/node there is no fetch for file URLs, so test with `initSync({ module: fs.readFileSync(path) })` in a setup file, or test the Rust logic with `cargo test` and keep a thin JS smoke test [knowledge].
2. **wasm-pack `--target bundler` + `vite-plugin-wasm` (+ `vite-plugin-top-level-await`).** You import the package as plain ESM (`import { score } from "scoring-wasm"`), so there's no init call. Menci/vite-plugin-wasm (435 stars) states support for Vite 2.x to 8.x. It needs the top-level-await plugin unless `build.target` is `esnext` [verified].
   - Vitest: Vitest reuses Vite plugins, so add the plugin to the test config too (unverified for Vitest + jsdom, so do a quick spike) [knowledge].
3. **vite-plugin-wasm-pack (nshen, 273 stars, 19 open issues).** Wraps wasm-pack crates for Vite and expects a `--target web` build [verified]. I couldn't see an update date. Treat it as possibly stale and prefer option 1 or 2.
4. **Vite native `?init` import** [knowledge]. Vite can import `foo.wasm?init` natively. That only fits raw WASM without wasm-bindgen glue, which is awkward for strings and structs, so it ranks below the others for this game.

**Windows build notes** [knowledge]:

- Install rustup with the MSVC toolchain. VS Build Tools ("Desktop C++") are needed because proc-macros like wasm-bindgen's compile for the host. The wasm itself links with rust-lld.
- Then run `rustup target add wasm32-unknown-unknown`.
- Pin the `wasm-bindgen-cli` version to the crate's `wasm-bindgen` version, or the build errors on a version mismatch.

**Tooling status:**

- The rustwasm org and the Rust+WASM book were sunset (book: "no longer maintained"; Rust blog post dated 2025-07-21) [verified].
- wasm-bindgen moved to the `wasm-bindgen` org and is active: 9.2k stars, release 0.2.129 on 2026-09-23, guide at https://wasm-bindgen.github.io/wasm-bindgen/ [verified].
- I didn't confirm wasm-pack's maintenance status. Prefer the plain `wasm-bindgen` CLI plus a small npm script, so the build doesn't depend on wasm-pack.

## 2. What fits Rust/WASM in this game

- **Pure scoring** (Jev answers + thresholds -> score): best fit. It's pure, deterministic, easy to unit-test in `cargo test`, and a good portfolio story.
- **Replay re-scoring of the command log:** good fit. It's a batch call: send the whole log once and get all the scores back.
- **Timer math:** poor fit. It's tiny, runs every rAF frame, and is tied to `performance.now()`. Calling into WASM every frame costs more than the math.
- **Not a fit:** the state machine and stores (Zustand), hotkeys, and the Jev calls, which stay on the server.

**Honest note on speed:** at this scale (tens of arguments per round, hundreds of commands per log), JS already finishes in microseconds. WASM won't make anything measurably faster, and passing strings or objects across the boundary (serde or JSON encode/decode) can make it slower. Speed only shows up with large batch work, for example re-scoring thousands of saved sessions under many thresholds in one call. Frame the goal as learning and portfolio value, with correctness and parity as the proof. Show it with a benchmark (the TS reference vs WASM on 10k logs) instead of claiming a speedup. Keeping a TS scorer as a reference and writing a parity test against it is a strong portfolio piece.

## 3. Example repos (all fetched and confirmed)

- https://github.com/kusakabe-t/vite-react-ts-with-wasm-sample: React+TS+Vite with a `wasm/` crate. Tiny (1 commit), but the exact stack.
- https://github.com/nshen/vite-plugin-wasm-pack: Vite plugin with example folders showing local-crate and npm-crate imports.
- https://github.com/Menci/vite-plugin-wasm: the plugin's README covers the bundler-target setup for Vite 8.
- https://github.com/spa5k/monorepo-typescript-rust: pnpm+Turborepo monorepo with a Vite app, a Next app, and a Rust actix-web backend (38 stars). It shows TS+Rust monorepo layout, but no WASM.
- https://github.com/trevortrinh/axum-react: React frontend + Rust Axum backend, with OpenAPI-generated TS types (2 stars).
- https://github.com/napi-rs/package-template: Rust native addon for a Node backend, with a Windows CI matrix (372 stars). This is the Nest-side path if it's ever needed.

Not found: no verified repo combines React+Vite + NestJS + Rust/WASM. Skipped: cmdcolin/rust_react_monorepo_template (uses CRA, not Vite) and vasilecampeanu/rust-wasm-react-template (no Vite visible).

## 4. Learning path (beginner -> this use case)

1. The Rust Book, chapters 1-10 (ownership, structs, enums, traits): https://doc.rust-lang.org/book/ [knowledge, official]
2. Rustlings exercises alongside it: https://github.com/rust-lang/rustlings [verified, 64.9k stars]
3. wasm-bindgen guide (exporting functions, passing strings and structs, serde-wasm-bindgen): https://wasm-bindgen.github.io/wasm-bindgen/ [verified link]
4. Rust+WASM Game of Life tutorial, for concepts only (the book is unmaintained, so tooling commands may be dated): https://rustwasm.github.io/docs/book/ [verified]
5. Vite+React wasm walkthrough: https://dev.to/jambochen/using-rust-webassembly-in-vite-react-a-modern-game-of-life-example-hde [verified]

Suggested first project: port the scoring function to a `scoring` crate with `cargo test`, then expose `score_log(json) -> json` and write a Vitest parity test against the TS scorer.

## 5. Community Jev Rust crates

- **typesafe-ai-rs** (gilljon): v0.2.0 on 2026-12-03, 2 versions, 7 stars, 11 commits, MIT. Says "not an official TypeSafe SDK" and claims parity with Python SDK 0.7.6 (unverified) [verified].
- **typesafe-jev** (thehumanworks, repo jevgrep): v0.2.0 on 2026-09-21, 2 versions. Explicitly not official [verified].
- **typesafe-sdk-rust** and **jev-rs**: seen in search results only, not checked.

Verdict: these are real but young, single-maintainer, and unofficial. They're also irrelevant to the browser-WASM goal, because Jev stays on the Nest server (the API key must never reach the client). Don't use them in this project.
