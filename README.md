# moi package registry

[Browse the catalog](https://moi-meta.github.io/moi-registry/) · [Registry JSON](docs/registry-sdk2.json) · [Package guide](PACKAGES.md) · [SDK](https://github.com/moi-meta/moi)

Choose from 31 packages for desktop GPU rendering, imaging, barcodes, Bluetooth, charts, LAN discovery, cursor themes, CSV, dates, PDF reports, data protection, preferences, UI, localization, concurrency, media, advertising and purchases. [The directory](PACKAGES.md) lists working examples and supported targets. Twenty-one stable packages cover all six targets. Seven support Android only, two cover all desktop targets, and the Markdown preview targets Windows and Android.

[moi-gpu 0.4.0](https://moi-meta.github.io/moi-registry/?package=moi-gpu%400.4.0) needs [moi 2.25.0](https://github.com/moi-meta/moi/releases/tag/v2.25.0) or a newer 2.x SDK. Chain [compute passes](https://github.com/moi-meta/moi-gpu/blob/v0.4.0/README.md#resident-storage) and poll for results without waiting on the GPU. The desktop [Facet viewer](https://github.com/moi-meta/moi-gpu/tree/v0.4.0/examples/viewer) uses a typed moi vertex and fragment pair. Install with `moi add moi-gpu@0.4.0 --registry https://moi-meta.github.io/moi-registry/registry-sdk2.json`.

[Café Bazaar Billing 0.5.0](https://moi-meta.github.io/moi-registry/?package=moi-cafebazaar-billing%400.5.0) and [Myket Billing 0.6.0](https://moi-meta.github.io/moi-registry/?package=moi-myket-billing%400.6.0) accept a server-issued order reference with `purchase-for`. See [Android purchases](PACKAGES.md#android-purchases-and-banners) for the flavor commands.

[moi-i18n 0.7.0](https://moi-meta.github.io/moi-registry/?package=moi-i18n%400.7.0) accepts Latin, Persian and Arabic-Indic digits in the same field on stable moi 2.x. Use `ascii-digits` for search and `parse-number` for exact decimal values. Install from the live index with `moi add moi-i18n@0.7.0 --registry https://moi-meta.github.io/moi-registry/registry-sdk2.json`.

With SDK 2.11, [moi-markdown 0.1.0-preview.7](https://moi-meta.github.io/moi-registry/?package=moi-markdown%400.1.0-preview.7) wraps previews to the available width. Use `moi add moi-markdown@0.1.0-preview.7` to select this prerelease.

On SDK 2.9, [moi-imaging](https://moi-meta.github.io/moi-registry/?package=moi-imaging) 0.3.0 imports large photos into bounded previews, handles EXIF orientation and copies RGBA regions exactly. Use `copy-regions` for replacement and `composite` for blending. [moi-barcode](https://moi-meta.github.io/moi-registry/?package=moi-barcode) generates and reads codes from bitmaps and camera frames.

On SDK 2.16 or newer, [moi-settings 0.5.0](https://moi-meta.github.io/moi-registry/?package=moi-settings) can import selected Android SharedPreferences once. Use `moi add moi-settings@0.5.0 --registry https://moi-meta.github.io/moi-registry/registry-sdk2.json`. Only Android builds importing `moi-settings/shared-preferences` include the reader. See the [startup example](https://github.com/moi-meta/moi-settings/blob/v0.5.0/examples/import/main.moi).

On SDK 2.10 or newer, [moi-bluetooth 0.4.0](https://moi-meta.github.io/moi-registry/?package=moi-bluetooth) reports connection modes, opens system Bluetooth settings where available and offers OS-assisted Classic pairing on Android, Windows and Linux. Use `moi add moi-bluetooth --features ble,discovery` to opt into both scanning features. On Android, only set `"androidNeverForLocation": true` in `moi.json` if your app never derives physical location from scan results.

[moi-charts 1.2.0](https://moi-meta.github.io/moi-registry/?package=moi-charts%401.2.0) uses moi 2.12 to keep dashed lines and radar outlines aligned in the app and in SVG and PNG exports. SDKs 2.7 through 2.11 can keep 1.1.0.

On SDK 2.4 or newer, [moi-network 0.6.0](https://moi-meta.github.io/moi-registry/?package=moi-network%400.6.0) offers independent checkboxes for authenticated TLS with scoped profiles and client identities, TCP clients with DNS and IPv6/IPv4 fallback, advisory network cost and Android Wi-Fi multicast. Select TCP and cost to copy a command with `--features cost,tcp` and see both imports. UDP alone needs none of these features. Existing `moi-multicast` and older network pins remain available.

The explorer shows each package once and prefers the newest matching stable release. Open [moi-forms](https://moi-meta.github.io/moi-registry/?package=moi-forms) to browse all its versions, or link directly to [moi-forms 0.1.0](https://moi-meta.github.io/moi-registry/?package=moi-forms%400.1.0). Each version has its own install command, documentation, targets, SDK range, dependency pins and checksum. Returning to the results keeps your search and filters.

Install [billing and banner providers](PACKAGES.md#android-purchases-and-banners) individually. SDK 2.3 adds Adivery rewarded video alongside banner ads. Check the minimum SDK on each release. Earlier SDKs can select a compatible version on each package page. Each package includes a sample project with the required flavor settings.

[Search the public API](https://moi-meta.github.io/moi/v2.16.0/) or browse [the moi-crypto API](https://moi-meta.github.io/moi-registry/?package=moi-crypto%400.5.0). Run `moi api show moi-crypto/sha256-update!` offline to see both signatures, parameter types, failure behavior and examples before installing.

The latest releases of all 31 packages include `moi-editor.json` for VS Code and Zed. Use a compatible SDK and run `moi deps .` in your project. [See how package-defined forms work](https://github.com/moi-meta/moi/blob/main/docs/extensions.md). Existing projects can keep their previous pins.

## Install from a project

The [SDK](https://github.com/moi-meta/moi#installation) ships a snapshot of the index. Use the explicit versions below with SDK 2.16.0. For SDK 1.1.0, follow **For SDK 1.1** on the package page or omit the version for stable packages. The resolver selects a compatible release.

```sh
moi search sound
moi info moi-sound
moi add moi-sound@0.5.0 --registry https://moi-meta.github.io/moi-registry/registry-sdk2.json
moi deps
```

Import `moi-sound:sound` to play [short WAV or PCM effects](https://github.com/moi-meta/moi-sound/blob/v0.5.0/README.md). Version 0.5.0 adds variation banks, group limits and priority-based voice replacement. For music and video use [moi-playback](https://github.com/moi-meta/moi-playback). [moi-mpv](https://github.com/moi-meta/moi-mpv) installs that dependency and supplies a decoder. [moi-metadata](https://github.com/moi-meta/moi-metadata) can read tags and cover art independently.

## Use the live index

GitHub Pages serves [docs](docs/) directly. Search runs in the browser. The index contains metadata and exact digests. Authors keep the archives on their own GitHub Releases or HTTPS hosts. Choose the online index for a specific command with `--registry` or set `MOI_REGISTRY` for the session.

```sh
moi search --registry https://moi-meta.github.io/moi-registry/registry-sdk2.json
moi add moi-forms@0.6.0 --registry https://moi-meta.github.io/moi-registry/registry-sdk2.json
```

SDK 0.85.0 through 1.1.0 read the [previous schema 2 index](docs/registry-v2.json). The SDK 2 index also uses schema 2 and supports prerelease minimums combined with named candidates. The [frozen v1 index](docs/registry-v1.json) remains available for earlier clients. Each package declares its own minimum SDK. Use the bundled index on earlier SDKs. The directory uses `moi-spectrum`, `moi-swatches` and `moi-mpv` for new projects. The [testing toolkit](https://github.com/moi-meta/moi/blob/main/docs/testing.md#testing-an-app) ships with SDK 0.61.0.

## Contribute

1. [Create and test a package](https://github.com/moi-meta/moi/blob/main/docs/plugins.md). Give your library its own namespace, documentation, examples, tested targets and license.
2. Run `moi publish my-package --output out`. Upload the exact versioned ZIP and its checksum to your release. Share the signed checksum through a trusted channel.
3. Append an entry to [the index](docs/registry-sdk2.json) in a pull request. Follow the [schema](CONTRIBUTING.md). Use a versioned HTTPS ZIP and its SHA-256. Keep every published pin immutable.
4. Include evidence for each target, transitive dependency, native binary and permission. Reviewers check source, notices and behavior before merging. Listing a package does not confer trust. You can also publish and install independently.

## Verify the site

The [registry workflow](.github/workflows/check.yml) runs the current resolver on pull requests. It compares old pins with the base commit, checks the frozen indexes and reproduces the public reference from verified ZIPs. If a submission adds a package outside the current SDK range, that review also runs the earlier resolvers. Pushes to feature branches and version tags do not start extra runs.

Every minimum SDK must have a public GitHub release with source, Windows toolchain, checksum list and detached signature. The workflow compares each [test pin](tests/sdks.json) with the commit behind its annotated release tag. Keep the current resolver first in the list.

After merge, one independent job exercises all earlier pinned SDKs in a single checkout, sharing the compiler and digest-checked downloads. Failures still fail that job. Use **Run workflow** to repeat both checks.

For local verification, run `./moi help` in the adjacent pinned SDK checkout, then `scheme --libdirs scheme --script ../moi-registry/tests/validate.ss` with that SDK’s Chez executable. Set `BASE` to the previous registry commit for the immutable pin check. Every entry must be covered by at least one pinned resolver. Validation reads manifests and checks dependencies and archive digests without executing submitted libraries.

To test the responsive catalog locally, install Node, playwright-core and axe-core for development. Set `CHROME_PATH` to a Chromium executable, then run `node tests/site.cjs`. Pass the public site URL as an optional argument to verify a deployment. The published site needs no dependencies or build step.
