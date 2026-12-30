.PHONY: build native wasm generate-data check-data check test testcli cli-test fmt

build: native wasm

native:
	moon build --target native --release
	mkdir -p bin
	cp _build/native/release/build/actionlint.exe bin/actionlint

wasm:
	moon build --target wasm --release
	mkdir -p bin
	cp _build/wasm/release/build/actionlint.wasm bin/actionlint.wasm

generate-data:
	moon run --target native scripts/generate_builtin_data.mbtx

check-data:
	moon run --target native scripts/generate_builtin_data.mbtx -- --check

check: check-data
	moon check --target native --deny-warn
	moon check --target wasm --deny-warn

test:
	moon test --target native
	moon test --target wasm

testcli:
	ACTIONLINT_TEST_TARGET=native moonx moonbit-community/mooncram@latest -- test tests/cli --target native --release
	ACTIONLINT_TEST_TARGET=wasm moonx moonbit-community/mooncram@latest -- test tests/cli --target wasm --release

cli-test: build
	$(MAKE) testcli

fmt:
	moon info
	moon fmt
