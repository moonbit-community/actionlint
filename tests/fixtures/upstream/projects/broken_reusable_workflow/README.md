These fixtures keep reusable workflows in [`reusable`](./reusable) so they are
loaded as dependencies rather than collected as top-level workflows. This
preserves deterministic diagnostics for broken reusable workflow metadata in
the project fixture test.
