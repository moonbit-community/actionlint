These fixtures are compared by `internal/workflow/format_wbtest.mbt` for JSON,
JSONL, Markdown, and SARIF on both native and wasm (`make test`).

The runner reads `test.yaml` here while rendering its logical path as
`testdata/format/test.yaml`. It uses `sarif_template.txt` for SARIF and adjusts
only the expected tool version in memory. The checked-in goldens retain their
original content and paths.

For an intentional formatting change, review the focused test's actual output
and update only the affected golden. Do not regenerate these files by passing
their physical path to the CLI: that would also change the expected diagnostic
paths. Pyflakes is no longer supported by this project.
