# Changelog

All notable changes are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versioning: [SemVer](https://semver.org/).

## [Unreleased]

## [0.6.1] - 2026-12-02

### Fixed
- Logic Sim v0.6.1: each workbench example's "Learn this in ArchLab" link now opens the module that teaches it (several pointed at the wrong one).
- `CONTRIBUTING.md` clones with `--recurse-submodules` and explains how to change the workbench submodule; the Persian README describes the Logic Sim workbench like the English one.

## [0.6.0] - 2026-12-02

### Added
- The Logic Sim workbench ([logic-design-sim](https://github.com/AmirrezaAminrad/logic-design-sim) v0.6.0) is a git submodule at `Logic Sim/`, embedded on ArchLab's Logic Sim page in English and Persian. Clone with `--recurse-submodules`.
- One shared set of Mano Basic Computer programs: ArchLab runs them on its register-level machine and the workbench on a gate-level one; a test checks both assemblers agree and every expected answer.
- Cross-links: "Run it on the gate-level circuit" on the Mano machine, and "Learn this in ArchLab" on the workbench's example cards.
- New lessons across the CPU, digital design, memory, pipelining and I/O modules, and the assembly-language slide deck.
- Digital design: Quine–McCluskey tabular minimizer next to the K-map (merge columns, prime-implicant chart, essential primes, Petrick's exact cover), in English and Persian.
- `npm test`: node:test suite checking the minimizer against an independent brute-force oracle; runs in CI.

### Changed
- The slide deck's thumbnail strip no longer scrolls the page down on load.
- The K-map's minimal sum of products now comes from the exact Quine–McCluskey cover instead of a greedy one.

## [0.5.0] - 2026-10-08

### Fixed
- cpu-cache-lab: Linux `--cpu N` now indexes the process's allowed CPUs (works in containers/cpusets) and unpinning restores the original mask.
- cpu-cache-lab: `-ldl` is passed at link end; `make test` now covers `false_sharing` and the full simulator suite; `PYTHON` is configurable (`python3` on Linux).

### Changed
- CI builds and tests the C++ lab on Linux (make + CMake) and Windows (MSYS2), and the simulator on Python 3.10/3.12.
- `CMakeLists.txt` now builds every benchmark and registers `ctest` self-tests.
- Root README rewritten for newcomers, plus a Persian version (`README.fa.md`).
- Lab docs: portable quickstart, reference-machine wording, new `docs/README.md` index.

## [0.1.0] - 2026-10-08

### Added
- ArchLab: interactive modules for logic, digital design, CPU, memory hierarchy, pipelining.
- Full English / Persian (RTL) UI with bundled Vazirmatn font.
- Three motion reels drawn live on canvas from source (history of the processor, ArchLab showreel, Antikythera mechanism).
- cpu-cache-lab: microbenchmarks, matmul ladder, Python cache & coherence simulators, measured results.
- `npm run i18n:check`, `npm run ci`, GitHub Actions workflow, contribution docs.

### Changed
- Motion reels no longer ship as 69 MB of MP4 files; they render in the browser.
