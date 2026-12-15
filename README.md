# moi package registry

[Browse the catalog](https://moi-meta.github.io/moi-registry/) · [Registry JSON](docs/registry-v1.json) · [SDK](https://github.com/moi-meta/moi)

GitHub Pages serves the files in `docs/`. Search runs in the browser. The index contains metadata and exact digests. Authors keep package archives on their own GitHub Releases or HTTPS hosts. The SDK ships a snapshot and reads this live index only when explicitly selected.

```sh
moi search --registry https://moi-meta.github.io/moi-registry/registry-v1.json
moi add moi-forms@0.1.0 --registry https://moi-meta.github.io/moi-registry/registry-v1.json
```

If you use an explicit registry URL, switch to the address above. The first six external releases retain their original download URLs and SHA-256 digests. GitHub redirects those downloads to the transferred repositories. Use the new repository URLs for future releases.

The catalog lists each release separately. [Spectrum](https://github.com/moi-meta/spectrum), [Swatches](https://github.com/moi-meta/swatches) and [mpv](https://github.com/moi-meta/mpv) now ship from their own repositories. Their 1.0.0 records still resolve to the original SDK snapshots. Use an exact version to reproduce an older installation.

## Contribute

1. [Create and test a package](https://github.com/moi-meta/moi/blob/main/docs/plugins.md). Give your library its own namespace, documentation, examples, tested targets and license.
2. Run `moi publish my-package --output out`. Upload the exact versioned ZIP and its checksum to your release. Share the signed checksum through a trusted channel.
3. Append an entry to [the index](docs/registry-v1.json) in a pull request. Follow the [schema](https://github.com/moi-meta/moi/blob/main/packages/CONTRIBUTING.md). Use a versioned HTTPS ZIP and its SHA-256. Only SDK-bundled sources use the sdk prefix. Keep every published pin immutable.
4. Include evidence for each target, transitive dependency, native binary and permission. Reviewers check source, notices and behavior before merging. Listing a package does not confer trust. You can also publish and install independently.

## Verify the site

Run `pwsh -File tests/validate.ps1 -SdkPath ../moi` with an adjacent SDK checkout. CI checks the JSON, compatibility, manifest identities, dependency graph, archive digests and previous pins without executing submitted libraries.

To test the responsive catalog locally, install Node, playwright-core and axe-core for development. Set `CHROME_PATH` to a Chromium executable, then run `node tests/site.cjs`. Pass the public site URL as an optional argument to verify a deployment. The published site needs no dependencies or build step.
