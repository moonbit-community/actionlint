This directory preserves upstream repository-root discovery fixtures as reference
material. It is not currently executed by a dedicated MoonBit corpus runner.

The upstream tests were `TestLintFindProjectFromPath` and `project_test.go`.

`.git` directory is dynamically created when the test case is run because Git doesn't allow committing `.git` directory.
