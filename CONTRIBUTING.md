# Contributing and running a registry

An author can [publish a package](https://github.com/moi-meta/moi/blob/main/docs/plugins.md) on any HTTPS host. A registry is one static UTF-8 JSON file. It can cover a single project, an organization or a public catalog.

## Submit a package

Verify the minimum SDK on the [public release page](https://github.com/moi-meta/moi/releases) before publishing your package. Install that SDK in a clean environment and build with the package on each advertised target. Wait for the SDK release if a required API is still on a development branch.

All native plugins must use [ABI 2](https://github.com/moi-meta/moi/blob/main/docs/plugins.md#native-interface). The SDK 0.73.0 transition retired seven Spectrum and Swatches releases that require plugin ABI 1. Their original URLs and hashes remain in the [0.72.0 catalog](https://github.com/moi-meta/moi/blob/v0.72.0/registry/registry-v1.json).

1. Choose an unused namespace. Include the manifest, README, license and trusted source. For [package-defined forms](https://github.com/moi-meta/moi/blob/main/docs/extensions.md), add `moi-editor.json` and require SDK 0.71.0 or later. Specify exact versions for requirements. Document the imports, available targets, SDK range, lifecycle, permission use and third-party terms.
2. Run `moi publish my-package --output out` and test the resulting ZIP in a fresh project on every advertised target. Check the digest in the sidecar. Upload the archive to a versioned HTTPS URL. Keep an existing release immutable.
3. Submit an entry to the [public registry](https://github.com/moi-meta/moi-registry#contribute) in a pull request. The SDK refreshes its local snapshot at release time. Include source and documentation links that identify the exact revision. For third-party submissions use the public archive URL and SHA-256. An independent registry can list your release immediately.
4. Include platform test results and describe compatibility changes. Never reuse a name and version for different bytes. For a new release, retain the previous entries, pins and artifacts. Reviewers should reproduce the archive, inspect the source and verify the license and any binary dependencies before merging.

## Document the release

For moi 1.1 and later, use [editor metadata schema 2](https://github.com/moi-meta/moi/blob/v1.1.0/docs/extensions.md#public-reference-metadata-in-moi-11) to document every export. Include call shapes, parameter types, defaults, errors, examples and any lifecycle requirements. The SDK reads the source as data during publication. It rejects missing and stale guides.

After adding a verified archive to the index, run these commands from a sibling SDK checkout. Review the generated file before copying it to `docs/reference.json` in this repository. Leave the file generated. The explorer checks the package name, version and SHA-256 before showing any entries.

```sh
./moi tools reference --source ../moi-registry/docs/registry-sdk2.json --output build/registry-review
git diff --no-index ../moi-registry/docs/reference.json build/registry-review/packages.json
```

Test a direct link such as [moi-crypto 0.4.0](https://moi-meta.github.io/moi-registry/?package=moi-crypto%400.4.0) and its previous version. The versioned README stays available when public API data has yet to reach Pages.

Include the exact `moi add` command, a short `.moi` import and a working example in the package README. Check that the release link, SDK range, target list and license agree with the tagged manifest. A package that uses only Scheme can still depend on a host feature. Verify each listed target, including both Mac architectures or Android ABIs when you advertise both.

Update the [directory](PACKAGES.md) with the current name and target support. Keep old archive URLs and hashes intact during a rename. Point new users at the new name and show existing users which imports and pins change.

## Schema 2

Append new records to `docs/registry-sdk2.json`. Keep `registry-v1.json` and `registry-v2.json` frozen for older resolvers. Use `sdk.candidates` for an explicit list of prerelease SDKs inside the supported range. Every dependency must support these versions too.

Use `{"schema": 2, "packages": [...]}`. Each entry contains all fields shown in the [live example](docs/registry-sdk2.json).

| Fields | Meaning |
| --- | --- |
| `name`, `version` | Package namespace and exact SemVer identity. Each pair is unique. |
| `summary`, `license` | Short, plain description and license identifier or terms. |
| `documentation`, `repository` | HTTPS links for users and reviewers. |
| `sdk` | Inclusive `min`, exclusive `before` and optional `candidates` with exact SDK prereleases. Use SemVer strings. |
| `targets` | Nonempty subset of `windows-x64`, `linux-x64`, `macos-arm64`, `macos-x64`, `android-arm64-v8a`, `android-x86_64`. |
| `requires` | Map of exact dependency versions matching the manifest, or `{}`. Include all dependencies in the same index. |
| `source`, `sha256` | HTTPS ZIP and lowercase SHA-256 of that file. A local index can use an adjacent `name-version.zip`. |

The CLI limits the index to 4 MiB and dependency graphs to 256 packages and 64 levels. It checks dependency declarations against the archive and rejects cycles. Android permission and runtime declarations remain in the native manifest. Review those before importing the package.

## Test and host the index

```sh
moi search --registry ./registry-v2.json
moi info my-package@1.0.0 --registry ./registry-v2.json --json
moi new TestApp
moi add my-package --registry ./registry-v2.json --project TestApp
moi deps TestApp --target arm64-v8a
```

A local index can sit beside its ZIPs during testing. For remote use, provide HTTPS archive URLs and host the JSON at a stable HTTPS address. Pass `--registry https://example.org/registry-v2.json` to search, info, add and update, or set `MOI_REGISTRY`. The flag overrides the environment, which overrides the SDK catalog. The CLI uses one index per command. Use the same selection when updating. There is no implicit fallback to another registry.

Treat an index like a source of executable code. A digest checks that the downloaded bytes match a pin. It cannot establish the trustworthiness of a new publisher. Inspect the changes to `moi.json`, including new indirect dependencies, before committing. Keep private credentials outside URLs and manifests.
