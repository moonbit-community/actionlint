# Built-in data

`builtin.json` is the project-maintained source for every built-in table in
`internal/data/builtin_data.mbt`. It contains webhook types, permission scopes,
context availability and types, rule descriptions, runner labels and compatibility,
action inputs and outputs, outdated action specs, branding names, and timezones.

The initial JSON was extracted from the committed MoonBit data at repository
commit `6cc9345163a37394cb88b94be4f58550c3585326`. It preserves every field value
and table/member order. The actionlint-derived tables originated in actionlint
1.7.12 (pre-migration baseline tree
`77e94406357b47372929b4614abd3848cd1c761a`). The timezone list was exported from
Go 1.25's bundled IANA database and contains names only. See
[THIRD_PARTY_NOTICES](../THIRD_PARTY_NOTICES) for licenses and source recovery.

The initial dataset contains 218 action entries, 598 timezones, 9 branding colors,
and 257 branding icons. `BrandingColors` and `BrandingIcons` retain their original
keys and member order, using string arrays in place of Go map source text.
Consumers match complete names case insensitively and retain existing empty-value
handling. Pyflakes rules are excluded, as they were before migration.

To maintain the data:

1. Edit `data/builtin.json`, preserving intentional ordering and existing schema.
2. Run `make generate-data` with Node.js 22 or later.
3. Review both the JSON and generated MoonBit diff.
4. Run `make check`, `node --test scripts/generate_builtin_data.test.mjs`,
   `ACTIONLINT_REQUIRE_CHECKERS=1 make test`, and `make cli-test`.

The generator reads local JSON only, checks required fields and top-level types,
and emits deterministic, ASCII-escaped MoonBit source already formatted for
`moon fmt`. `make check-data` runs its read-only `--check` mode; invalid data,
missing output, or stale output returns a nonzero exit code. This is also part of
`make check`, used by CI and pre-publish validation.

Generated source is committed, so normal builds do not run the generator.
There is no upstream download, sync, or import mechanism. The separate
`scripts/generate_quote_unicode.go` tool continues to maintain the Unicode quote
table independently.
