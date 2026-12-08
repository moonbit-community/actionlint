This directory contains the 30 projects executed by the upstream project fixture
test in `internal/workflow/fixtures_wbtest.mbt` on native and wasm.

Each directory represents one project. And `<project>.out` file describes all errors when linting the project (one error per
line). Error messages in the file must be sorted by file paths and error positions. An empty file means no error.

Each project must contain `workflows` directory and it must contain at least one workflow file.

The runner resolves local metadata relative to each project directory. File
paths in `.out` files are relative to that directory. Diagnostic messages retain
the original logical `testdata/...` paths.

```
├── some_project
│   ├── actionlint.yaml
│   ├── action1
│   │   └── action.yaml
│   ├── action2
│   │   └── action.yaml
│   └── workflows
│       ├── workflow1.yaml
│       └── workflow2.yaml
└── some_project.out
```
