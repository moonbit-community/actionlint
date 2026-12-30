# actionlint for MoonBit

An independently maintained GitHub Actions workflow linter implemented in
MoonBit, with actionlint 1.7.12 as its current compatibility reference. Supports
native and wasm targets. Built-in data and test assets are maintained in this
project; building and running it requires no Go source tree or Go toolchain.

## Build and run

The MoonBit toolchain is required. Download dependencies before the first build:

```sh
moon update
make build

# native
./bin/actionlint -help
./bin/actionlint .github/workflows/ci.yml
./bin/actionlint                 # Discover workflows in the current Git repository

# wasm: run with MoonBit's moonrun, with file and subprocess access
moonrun bin/actionlint.wasm .github/workflows/ci.yml
```

You can also run directly from source:

```sh
moon run --target native . -- -oneline .github/workflows/ci.yml
moon run --target wasm . -- -help
cat workflow.yml | ./bin/actionlint -stdin-filename workflow.yml -
./bin/actionlint -format '{{json .}}' workflow.yml
./bin/actionlint -init-config
```

Use `make native` / `make wasm` to build the corresponding release artifact
separately. The wasm artifact uses the host interfaces provided by
`moonbitlang/core/async` and requires `moonrun`; it cannot run directly in a browser.

## Features

- Supports CLI arguments, standard input, multiple input files, repository
  discovery, configuration loading, and exit code behavior.
- Validates workflows, jobs, steps, events, cron schedules, runner labels,
  permissions, matrices, job dependencies and cycles, environment variables,
  credentials, and deprecated commands.
- Parses Actions expressions and checks context availability, types, built-in
  functions, properties and indexes, inputs, secrets, needs and steps outputs,
  and untrusted expressions in scripts.
- Checks action and reusable workflow references, inputs, and outputs; reads
  local action metadata and reusable workflows. Includes records for 218 popular
  actions, initially captured from actionlint 1.7.12.
- Supports `.github/actionlint.yaml` / `.yml`, custom runner labels,
  configuration variables, path globs, and regular expression ignore rules.
- Provides diagnostics with source indicators, single-line and colored output,
  and `-format` templates. Supports JSON, JSONL, Markdown, SARIF,
  range / if / with / define / template, variables, pipelines, and common template
  functions. Handles UTF-8 column positions, Chinese text, emoji, and CRLF.
- Optionally invokes ShellCheck, including commands with quoted arguments and
  additional arguments. Automatically disables it when not installed; it can also
  be disabled with `-shellcheck=`.

Exit codes: `0` for no issues, `1` for detected issues, `2` for CLI argument errors,
and `3` for file, configuration, or runtime errors. `-version` displays the port's
version and compatibility baseline.

Standard diagnostics use ANSI colors by default, including when piped or
redirected. Pass `-no-color` or set `NO_COLOR` to a nonempty value for plain text.
`TERM=dumb` also disables colors unless `-color` is passed.

Removing Pyflakes is an intentional incompatibility with actionlint 1.7.12.
`-pyflakes`, `--pyflakes`, and their empty-value, assigned-value, and standalone
forms are treated as unknown arguments and return exit code `2`. `shell: python`
remains valid, including job and workflow default shells, and Actions expressions
in Python steps are still checked. Pyflakes is no longer invoked and its
diagnostics are no longer reported. Help text, verbose/debug logs, `allKinds`,
and the SARIF rule list no longer include this integration.

### Diagnostic ignore patterns

`-ignore` and `paths.*.ignore` in the YAML config use MoonBit's standard-library
regex syntax. Existing Go/RE2 ignore patterns may need to be updated.

- Use `(?i:pattern)` for case-insensitive matching.
- Use character classes such as `[a-z]`, `[^a-z]`, or `[[:digit:]]` in place
  of Go shorthands such as `\d`. POSIX character classes are ASCII-based. Escape
  a literal dash inside a class as `\-`.
- A dot (`.`) matches any character, including a newline.
- Each counted quantifier has a limit of 256. For example, `x{256}` is valid
  and `x{257}` returns a pattern error.

Each pattern is searched within the diagnostic message. Repeat `-ignore` to
apply multiple patterns. YAML ignores apply only to files matching the
corresponding path glob. Invalid patterns return exit code `3`.

## Validation

The Markdown CLI tests require a MoonBit toolchain with `moon testcli`.
The remaining validation scripts are standalone MoonBit `.mbtx` scripts.

```sh
make check
moon run --target native scripts/generate_builtin_data_test.mbtx
moon info
moon fmt --check
ACTIONLINT_REQUIRE_CHECKERS=1 make test
make cli-test
bin/actionlint
moon run --target native scripts/audit_reachability.mbtx
```

Pull requests, pushes to `main`, and manual Mooncakes publishes use the same
checks. CI requires clean generated interfaces and formatting, treats MoonBit
warnings as errors on native and wasm, and runs the release CLI against the
repository's own workflows. The reachability audit uses MoonBit's symbol
references to find production functions unreachable on every supported target.
Failed CI runs attach any available regression reports.

The complete 598-file upstream corpus is preserved in
[tests/fixtures/upstream](tests/fixtures/upstream/README.md), including hidden
files, empty goldens, and the real-world workflow archive. The current tests
execute **230 workflow fixtures and 30 project fixtures** on
native and wasm, comparing diagnostic content, ordering, and positions. Additional
tests cover JSON / JSONL / Markdown / SARIF output, configuration, and Unicode
regressions. All **136 CLI end-to-end scenarios** and **1602 behavior regressions**
now live in [tests/cli](tests/cli/README.md) as `mooncram` examples. They check
stdout, stderr, and exit codes on native and wasm, including configuration
creation, templates, Unicode, external command arguments, and large stdin inputs.
`make cli-test` builds release artifacts and runs the complete Markdown suite on
both targets.

To run the CLI tests or update their expectations after an intentional output
change, run from the repository root:

```sh
make testcli
# Or select one target
ACTIONLINT_TEST_TARGET=native moon testcli test tests/cli --target native
ACTIONLINT_TEST_TARGET=wasm moon testcli test tests/cli --target wasm

ACTIONLINT_TEST_TARGET=native moon testcli update tests/cli/cli.md --target native --dry-run
ACTIONLINT_TEST_TARGET=native moon testcli update tests/cli/cli.md --target native
make testcli
```

Review expectation changes before committing them. Inputs live under
`tests/cli/fixtures`, with expected outputs in the matching Markdown documents.
Plain files use `moonx cli/cat@0.2.4` for stdin. A MoonBit script supplies stdin
from JSON fixtures, creates isolated temporary projects for file-based cases, and
forwards the selected CLI's outputs and exit status. Set
`ACTIONLINT_TEST_TARGET` to match `--target` when invoking `moon testcli`
directly. The script uses this value to select the CLI artifact.
Non-UTF-8 outputs are represented losslessly in hexadecimal. Verbose/debug cases
assert all log lines with regexes only for elapsed milliseconds.

The behavior collections retain the original 160 behavior, 320 audit, 135
boundary, 717 review, 259 review-boundary, and 11 Pyflakes-removal inputs.
Intentional differences retain their upstream `baseline_expected` and
`difference_reason` in fixture data. Mock Pyflakes executables record invocations,
verifying that Python shells at all three levels never invoke them and that
expression errors are still detected.

All five upstream Python workflow fixtures are executed. For the four that
originally produced Pyflakes diagnostics, `tests/fixtures/upstream/differences.json`
stores empty diagnostic expectations, upstream expectations, and the reasons for
the differences. Fixtures that depend on ShellCheck require its command on `PATH`;
if it is missing, the JSON report marks them as skipped. To require these
ShellCheck fixtures to run:

```sh
ACTIONLINT_REQUIRE_CHECKERS=1 moon test --target native
ACTIONLINT_REQUIRE_CHECKERS=1 moon test --target wasm
```

The unit and fixture suites write `_build/compatibility-{native,wasm}.json` and
`_build/projects-{native,wasm}.json`. CLI failures are reported directly by
`moon testcli` with the Markdown location and output diff. See
[tests/cli/behavior_report.md](tests/cli/behavior_report.md) for the historical
baseline audit and the original before-and-after statistics.

## Compatibility scope

The fixtures and CLI comparisons described above pass; this does not prove full
equivalence for every possible input. Covered audit boundaries include 64-bit
index overflow in `format()`, brace escaping, key casing in `fromJSON()`,
interpolation diagnostic suppression, YAML document/tag positions, numeric
decoding, booleans/null/collections in local metadata, Docker URIs, deprecated
commands, CRON timezone names, and impossible dates.
For composite actions, `runs.steps: []` is accepted as in the baseline.
Special matrix keys and nested object matching follow the baseline's case rules.
Input types from the two workflow events are merged while `github.event.inputs`
retains string types. After structural parsing, only fields actually retained are
traversed, and only `if` is checked for snapshots. Duplicate metadata keys are
reported at the actual decoding level, and unknown configuration values are not
decoded recursively. CRON accepts Go's Unicode whitespace. Fatal errors while
reading, configuring, or checking multiple files suppress earlier diagnostics.
The established stricter checks still apply to all inputs of the same kind:
`workflow_call.required`, matrix include types, and the prohibition on refs in
local reusable workflow references. The existing 24 stricter-validation
differences retain both sets of expectations and their reasons; Pyflakes removal
differences are recorded separately.

Templates implement a compatible subset of Go text/template in MoonBit, including
lazy short-circuit evaluation, block and loop scopes, separate named-template
environments, distinctions between Int64/floating-point/missing values, type
comparisons, and common printf argument diagnostics. Full Go reflection,
arbitrary function calls, and the complete fmt formatting system remain out of
scope.
Supported printf features include argument indexes, dynamic width/precision,
hexadecimal strings, character quoting, base prefixes, known diagnostic structs,
and reference comparisons. The `f/F/e/E/g/G` formats use exact decimal conversion
and round-to-even, covering subnormal numbers, the largest finite floating-point
value, and high-precision output.
`index` / `slice` and `replace` with an empty search string preserve byte
semantics, including non-UTF-8 output. Field access after parentheses,
break/continue for the innermost range, and partial output before execution errors
are supported. If template execution fails, single-file processing preserves the
diagnostic exit code and suppresses the execution error, matching the baseline;
multi-file processing writes the error to stderr and returns `3`.
Low-level parsing errors for malformed YAML, rare Unicode display widths,
timezone transition boundaries, and exact timings and implementation details in
verbose/debug output may also differ from upstream. Regression tests cover
reading, parsing, ShellCheck disabling, and diagnostic statistics events, and
require Pyflakes logs to be absent.

## Code organization

The root package contains the CLI entry point in `main.mbt`. Application logic
lives under `internal/`.

| Subpackage | Responsibility |
| --- | --- |
| `cli` | Arguments, command execution, and help text |
| `model` | YAML nodes, diagnostics, error collectors, shared errors, and quoting |
| `yaml` | YAML parsing, tag / numeric compatibility, and position corrections |
| `json` | JSON access, numeric value preservation, syntax diagnostics, and encoding |
| `matching` | Path globs and compiled ignore pattern cache |
| `project` | Path handling, repository discovery, and workflow file collection |
| `config` | Configuration parsing, loading, and ignore rules |
| `data` | Built-in tables generated from project-maintained JSON |
| `expression` | Actions expression parsing, type inference, and untrusted input checks |
| `workflow` | Structural parsing, lint rules, metadata, external checkers, and linting orchestration |
| `template` | Output template parsing, validation, and execution |
| `output` | Diagnostic text, source indicators, and JSON field generation |

Dependencies flow from the root entry point to `cli`, then to the linting,
configuration, and output packages. Lower-level packages do not depend on the CLI.
`model` and `data` form the foundation; `workflow` combines parsing, expressions,
configuration, and rules. There are no circular package dependencies. Unit tests
live alongside each package's implementation, while upstream fixtures and output
format integration tests live in `internal/workflow/`. Each package exports only
the interfaces needed by other packages; the root package no longer exposes a
library API.

Built-in tables are maintained in [data/builtin.json](data/builtin.json),
including action metadata, expression contexts, runner labels, branding names,
and timezone names. To update them, edit the JSON, run `make generate-data`,
review the source and generated diffs, then run `make check` and the tests above.
`scripts/generate_builtin_data.mbtx` reads only this local JSON and deterministically
generates the committed `internal/data/builtin_data.mbt`. Ordinary builds use the
committed output. `make check-data` checks for invalid data or missing/stale
output without writing files; `make check` includes it, so CI and pre-publish
validation enforce consistency. There is no upstream fetch or sync step.
See [data/README.md](data/README.md) for provenance and maintenance details.

The independent Unicode table tool, `scripts/generate_quote_unicode.go`, remains
available for Unicode data maintenance. It is separate from the built-in data
generator and is not needed for ordinary builds.

The repository's original license is Apache-2.0. Ported actionlint logic, data,
help text, and test fixtures retain the upstream MIT notices; see
[THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES).
