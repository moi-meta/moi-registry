# moi package registry

[Browse the catalog](https://moi-meta.github.io/moi-registry/) · [Registry JSON](docs/registry-v1.json) · [Package guide](PACKAGES.md) · [SDK](https://github.com/moi-meta/moi)

GitHub Pages serves the files in `docs/`. Search runs in the browser. The index contains metadata and exact digests. Authors keep package archives on their own GitHub Releases or HTTPS hosts. The SDK ships a snapshot and reads this live index only when explicitly selected.

```sh
moi search --registry https://moi-meta.github.io/moi-registry/registry-v1.json
moi add moi-forms@0.1.0 --registry https://moi-meta.github.io/moi-registry/registry-v1.json
```

With moi 0.46.0, install [moi-metadata](https://github.com/moi-meta/moi-metadata) for tags and cover art or [moi-playback](https://github.com/moi-meta/moi-playback) for audio and video. [mpv 2.2.0](https://github.com/moi-meta/mpv/releases/tag/v2.2.0) pulls in moi-playback and provides its decoder on Windows, Linux and Android.

This index includes Linux x64. Use the moi 0.40.0 checkout or later to read it. On SDK versions through 0.39.0, use the bundled index without `--registry` or `MOI_REGISTRY`. [mpv 2.1.0](https://github.com/moi-meta/mpv/releases/tag/v2.1.0) pins mpv 0.41.0 across Windows, Linux and Android. The 2.0.0 plugin remains available for moi 0.36.0 through 0.39.0 in the [previous catalog](https://raw.githubusercontent.com/moi-meta/moi-registry/f8920a8d47f86af9c487fc2cd65e17dcae571adc/docs/registry-v1.json).

If you use an explicit registry URL, switch to the address above. The first six external releases retain their original download URLs and SHA-256 digests. GitHub redirects those downloads to the transferred repositories. Use the new repository URLs for future releases.

The catalog lists each release separately. [Spectrum](https://github.com/moi-meta/spectrum), [Swatches](https://github.com/moi-meta/swatches) and [mpv](https://github.com/moi-meta/mpv) now ship from their own repositories. Their 1.0.0 records still resolve to the original SDK snapshots. Use an exact version to reproduce an older installation.

## Contribute

1. [Create and test a package](https://github.com/moi-meta/moi/blob/main/docs/plugins.md). Give your library its own namespace, documentation, examples, tested targets and license.
2. Run `moi publish my-package --output out`. Upload the exact versioned ZIP and its checksum to your release. Share the signed checksum through a trusted channel.
3. Append an entry to [the index](docs/registry-v1.json) in a pull request. Follow the [schema](CONTRIBUTING.md). Use a versioned HTTPS ZIP and its SHA-256. Only the historical compatibility entries use the `sdk:` prefix. Keep every published pin immutable.
4. Include evidence for each target, transitive dependency, native binary and permission. Reviewers check source, notices and behavior before merging. Listing a package does not confer trust. You can also publish and install independently.

## Verify the site

From an adjacent moi checkout, run `./moi help` to bootstrap Chez, then `scheme --libdirs scheme --script ../moi-registry/tests/validate.ss` with the SDK’s Chez executable. Set `BASE` to the previous registry commit for the immutable pin check. See [the workflow](.github/workflows/check.yml) for the exact Linux commands. CI checks the JSON, compatibility, manifest identities, dependency graph, archive digests and previous pins without executing submitted libraries.

To test the responsive catalog locally, install Node, playwright-core and axe-core for development. Set `CHROME_PATH` to a Chromium executable, then run `node tests/site.cjs`. Pass the public site URL as an optional argument to verify a deployment. The published site needs no dependencies or build step.
