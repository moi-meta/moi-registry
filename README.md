# moi package registry

[Browse the catalog](https://moi-meta.github.io/moi-registry/) · [Registry JSON](docs/registry-v1.json) · [Package guide](PACKAGES.md) · [SDK](https://github.com/moi-meta/moi)

Choose from 13 packages for UI, testing, localization, concurrency, audio and video. [The directory](PACKAGES.md) lists working examples and supported targets. All 11 stable packages now cover Windows x64, Linux x64, both Mac architectures and both Android ABIs. The two previews target Windows and Android.

## Install from a project

The [SDK](https://github.com/moi-meta/moi#installation) ships a snapshot of the index. From a directory with `moi.json`, try the following.

```sh
moi search sound
moi info moi-sound
moi add moi-sound@0.1.0
moi deps
```

Import `moi-sound:sound` to play a [short effect](https://github.com/moi-meta/moi-sound). For music and video use [moi-playback](https://github.com/moi-meta/moi-playback). [moi-mpv](https://github.com/moi-meta/moi-mpv) installs that dependency and supplies a decoder. [moi-metadata](https://github.com/moi-meta/moi-metadata) can read tags and cover art independently.

## Use the live index

GitHub Pages serves [docs](docs/) directly. Search runs in the browser. The index contains metadata and exact digests. Authors keep the archives on their own GitHub Releases or HTTPS hosts. Choose the online index for a specific command with `--registry` or set `MOI_REGISTRY` for the session.

```sh
moi search --registry https://moi-meta.github.io/moi-registry/registry-v1.json
moi add moi-forms@0.2.0 --registry https://moi-meta.github.io/moi-registry/registry-v1.json
```

The index format includes Mac targets and needs SDK 0.41.0 or later. Each package declares its own minimum SDK. Use the bundled index on earlier SDKs. The directory uses `moi-spectrum`, `moi-swatches` and `moi-mpv` for new projects. A search for an exact release such as `swatches@2.0.0` finds a historical pin.

## Contribute

1. [Create and test a package](https://github.com/moi-meta/moi/blob/main/docs/plugins.md). Give your library its own namespace, documentation, examples, tested targets and license.
2. Run `moi publish my-package --output out`. Upload the exact versioned ZIP and its checksum to your release. Share the signed checksum through a trusted channel.
3. Append an entry to [the index](docs/registry-v1.json) in a pull request. Follow the [schema](CONTRIBUTING.md). Use a versioned HTTPS ZIP and its SHA-256. Only the historical compatibility entries use the `sdk:` prefix. Keep every published pin immutable.
4. Include evidence for each target, transitive dependency, native binary and permission. Reviewers check source, notices and behavior before merging. Listing a package does not confer trust. You can also publish and install independently.

## Verify the site

From an adjacent moi checkout, run `./moi help` to bootstrap Chez, then `scheme --libdirs scheme --script ../moi-registry/tests/validate.ss` with the SDK’s Chez executable. Set `BASE` to the previous registry commit for the immutable pin check. See [the workflow](.github/workflows/check.yml) for the exact Linux commands. CI checks the JSON, compatibility, manifest identities, dependency graph, archive digests and previous pins without executing submitted libraries.

To test the responsive catalog locally, install Node, playwright-core and axe-core for development. Set `CHROME_PATH` to a Chromium executable, then run `node tests/site.cjs`. Pass the public site URL as an optional argument to verify a deployment. The published site needs no dependencies or build step.
