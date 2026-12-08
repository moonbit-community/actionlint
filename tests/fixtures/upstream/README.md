# Upstream fixtures

This corpus was migrated intact from actionlint 1.7.12 in this repository:

- Repository commit: `6cc9345163a37394cb88b94be4f58550c3585326`
- Original directory: `baseline/testdata/`
- Baseline tree: `77e94406357b47372929b4614abd3848cd1c761a`
- Original corpus: 598 files, including hidden files, empty `.out` files, and
  `realworld/dataset.zip` (retained as an archive).

The archive's SHA-256 is
`1163bcf6b5a96f5d4afc4de8f17bcd4cea5efb7d74db3a1e7c3ecdb6960a7417`.

The upstream MIT license is preserved in [THIRD_PARTY_NOTICES](../../../THIRD_PARTY_NOTICES).
The original source can be recovered with
`git archive 6cc9345163a37394cb88b94be4f58550c3585326 baseline` or from
[rhysd/actionlint v1.7.12](https://github.com/rhysd/actionlint/tree/v1.7.12).

`internal/workflow/fixtures_wbtest.mbt` executes the current selection of 230
workflow cases in `ok/`, `err/`, and `examples/`, plus all 30 projects in
`projects/`, on native and wasm. `internal/workflow/format_wbtest.mbt` compares
JSON, JSONL, Markdown, and SARIF output in `format/`. Diagnostics retain logical
`testdata/...` paths so the original goldens remain usable.

`differences.json` records intentional differences with paths relative to this
directory. Each entry retains the current `expected`, upstream
`baseline_expected`, and `difference_reason`. The CLI suite's historical
comparisons remain in `tests/cli/fixtures/`.

Other directories, unselected workflow examples, and the real-world archive are
preserved reference material. Their presence does not imply they are executed
by the current tests. In particular, `find_project/` and the upstream benchmark,
configuration, and standalone metadata corpora have no dedicated corpus runner.

Run from the repository root:

```sh
ACTIONLINT_REQUIRE_CHECKERS=1 make test
```

ShellCheck cases run when `shellcheck` is on `PATH`. Without it, the ordinary
suite records skips; `ACTIONLINT_REQUIRE_CHECKERS=1` makes missing ShellCheck a
failure. Reports remain `_build/compatibility-{native,wasm}.json` and
`_build/projects-{native,wasm}.json`.
