# moi package directory

[Explore packages](https://moi-meta.github.io/moi-registry/) or inspect the [live catalog](docs/registry-sdk2.json). Each project has its own repository and version history. Check `moi info` for current target support, dependencies and licensing.

The [SDK 2 catalog](docs/registry-sdk2.json) includes earlier pins. Use [the frozen index](docs/registry-v2.json) on SDKs 0.85.0 through 1.1.0. Older SDKs should use their bundled catalog and leave `MOI_REGISTRY` unset.

If you set `MOI_REGISTRY` or pass `--registry`, use `https://moi-meta.github.io/moi-registry/registry-sdk2.json` for the public catalog. Existing projects keep working with their original download URLs and checksums. GitHub redirects the six original package downloads to `moi-meta`.

[Search the public API](https://moi-meta.github.io/moi/v2.16.0/) or browse [the moi-crypto API](https://moi-meta.github.io/moi-registry/?package=moi-crypto%400.5.0). Run `moi api show moi-crypto/sha256-update!` offline to see both signatures, parameter types, failure behavior and examples before installing.

The latest releases of all 31 packages include `moi-editor.json` for VS Code and Zed. Use a compatible SDK and run `moi deps .` in your project. [See how package-defined forms work](https://github.com/moi-meta/moi/blob/main/docs/extensions.md). Existing projects can keep their previous pins.

## Target support

The latest packages support SDK 2.12.0. Check each release for its minimum SDK. Select **For SDK 1.1** on a package page to find the previous pin. Older projects can choose an earlier version in the explorer and check the SDK range before upgrading. The [upgrade guide](https://github.com/moi-meta/moi/blob/main/docs/sdk-upgrades.md) distinguishes resolver rehearsals from released binaries.

Twenty-one stable packages support Windows x64, Linux x64, Apple silicon, Intel Macs and both Android ABIs. The six purchase and advertising adapters and the multicast lease target Android. Custom cursors and GPU rendering cover the four desktop targets. The Markdown preview targets Windows and Android. Check the version and SDK constraints when upgrading an existing lock.

On Linux and macOS, use [moi-mpv](https://github.com/moi-meta/moi-mpv) with `moi-playback`. On Windows and Android the system player is available without a decoder package. For a UI cue, `moi-sound` mixes short WAV or PCM clips independently of the media player.

## Android purchases and banners

These packages support arm64-v8a and x86_64. Use SDK 2.3.0 or later in the 2.x series for all six adapters. Google Ads and Tapsell also support earlier 2.x versions. Earlier SDKs can select a compatible version on each package page. Choose the features your app needs. The commands below assume an existing `play`, `bazaar` or `myket` flavor. Each example includes its project settings.

| Install | Example | Capability |
| --- | --- | --- |
| `moi add moi-adivery@0.6.0 --flavor myket` | [moi-adivery](https://github.com/moi-meta/moi-adivery/tree/v0.6.0/example) | Inline and bottom-docked banners and rewarded video on SDK 2.3. Supply separate app and placement IDs. |
| `moi add moi-cafebazaar-billing@0.5.0 --flavor bazaar` | [moi-cafebazaar-billing](https://github.com/moi-meta/moi-cafebazaar-billing/tree/v0.5.0/example) | Café Bazaar purchases, server-issued order references, localized prices and inventory restoration with Poolakey. |
| `moi add moi-google-ads@0.4.0 --flavor play` | [moi-google-ads](https://github.com/moi-meta/moi-google-ads/tree/v0.4.0/example) | AdMob banners with Google UMP consent and privacy options for moi Android apps. |
| `moi add moi-google-billing@0.5.0 --flavor play` | [moi-google-billing](https://github.com/moi-meta/moi-google-billing/tree/v0.5.0/example) | One-time Google Play purchases, restoration and explicit acknowledgement for moi Android apps. |
| `moi add moi-myket-billing@0.6.0 --flavor myket` | [moi-myket-billing](https://github.com/moi-meta/moi-myket-billing/tree/v0.6.0/example) | One-time Myket purchases, server-issued order references and inventory restoration. |
| `moi add moi-tapsell@0.4.0 --flavor myket` | [moi-tapsell](https://github.com/moi-meta/moi-tapsell/tree/v0.4.0/example) | Tapsell mediation banners for inline and docked placements in moi Android apps. |

Review the [Maven locks](https://github.com/moi-meta/moi/blob/v0.60.1/docs/distribution.md#android-dependency-locks) and merged permissions before distribution. Café Bazaar billing requires approval for `com.github.cafebazaar.Poolakey` at `https://jitpack.io`. Myket Billing requires explicit approval for the `ir.myket` group at `https://maven.myket.ir`. Keep the stores in separate flavors. Use sandbox accounts and test placements to validate purchase and ad behavior.

## Package directory

| Package | Use | Requires | Example |
| --- | --- | --- | --- |
| [moi-imaging 0.3.0](https://github.com/moi-meta/moi-imaging/tree/v0.3.0) | Fit oriented photos, copy exact regions, adjust, composite and export PNG, JPEG and WebP | SDK 2.9 | [Image tests](https://github.com/moi-meta/moi-imaging/blob/v0.3.0/tests/probe/main.moi) |
| [moi-barcode 0.1.0](https://github.com/moi-meta/moi-barcode/tree/v0.1.0) | Read and generate QR, Data Matrix, Code 128, EAN and UPC | SDK 2.9 | [Bitmap and frame tests](https://github.com/moi-meta/moi-barcode/blob/v0.1.0/tests/probe/main.moi) |
| [moi-bluetooth 0.4.0](https://github.com/moi-meta/moi-bluetooth/tree/v0.4.0) | Connection modes, system pairing, secure RFCOMM, optional discovery and BLE | SDK 2.10 | [Pairing test](https://github.com/moi-meta/moi-bluetooth/blob/v0.4.0/tests/pair/main.moi) |
| [moi-network 0.6.0](https://github.com/moi-meta/moi-network/tree/v0.6.0) | UDP, interfaces and LAN discovery. Use `--features tls` for server or mutual authentication, peer inspection and session reuse, `cost,tcp` for cost and dual-stack TCP with DNS, or `multicast` for the Android Wi-Fi lock. For SDK 2.3, use 0.1.0. | SDK 2.4 | [TLS, TCP and cost](https://github.com/moi-meta/moi-network/blob/v0.6.0/example/main.moi) · [Wi-Fi](https://github.com/moi-meta/moi-network/blob/v0.6.0/tests/multicast/main.moi) |
| [moi-multicast 0.1.0](https://github.com/moi-meta/moi-multicast/tree/v0.1.0) | Separate Android Wi-Fi lock for existing SDK 2.3 projects. [Migrate to the feature](https://github.com/moi-meta/moi/blob/main/docs/sdk-upgrades.md#moving-to-24) on SDK 2.4. | Android, SDK 2.3 | [Original example](https://github.com/moi-meta/moi-multicast/blob/v0.1.0/tests/probe/main.moi) |
| [moi-gpu 0.2.0](https://github.com/moi-meta/moi-gpu/tree/v0.2.0) | Stable instance batching, meshes, depth targets and canvas composition | [SDK 2.23.0](https://github.com/moi-meta/moi/tree/cc270c1cc91ec3c1bfdae26b7580a8dd7856e7b0), Windows, Linux and macOS | [Facet](https://github.com/moi-meta/moi-gpu/tree/v0.2.0/examples/viewer) |
| [moi-cursors 0.1.0](https://github.com/moi-meta/moi-cursors/tree/v0.1.0) | Animated desktop cursors | SDK 2.3.0, Windows, Linux and macOS | [Release probe](https://github.com/moi-meta/moi-cursors/blob/v0.1.0/tests/probe/main.moi) |
| [moi-icons 0.5.0](https://github.com/moi-meta/moi-icons/tree/v0.5.0) | 32 tintable SVG masks and an animated pulse | Canvas | [Sona](https://github.com/moi-meta/moi/tree/main/examples/sona) |
| [moi-forms 0.6.0](https://github.com/moi-meta/moi-forms/tree/v0.6.0) | Ordered field validation with `validate-fields`, submission and dirty checks | Scheme | [Daybreak](https://github.com/moi-meta/moi/tree/main/examples/daybreak) |
| [moi-i18n 0.7.0](https://github.com/moi-meta/moi-i18n/tree/v0.7.0) | Regional fallback, plurals, digit conversion, exact decimal parsing, number and date display, direction | Scheme, SDK 2.0.0 | [Folio](https://github.com/moi-meta/moi/tree/main/examples/folio) |
| [moi-charts 1.2.0](https://github.com/moi-meta/moi-charts/tree/v1.2.0) | Inspect live data, chart ranges and distributions and export PNG, SVG or CSV | SDK 2.12 | [Motion Insights](https://github.com/moi-meta/moi-charts/tree/v1.0.0/gallery) |
| [moi-markdown 0.1.0-preview.7](https://github.com/moi-meta/moi-markdown/tree/v0.1.0-preview.7) | Measured paragraphs, lists and fenced code | SDK 2.11.0 | [Report](https://github.com/moi-meta/moi/blob/main/tests/ecosystem/main.moi) |
| [moi-playback 0.7.0](https://github.com/moi-meta/moi-playback/tree/v0.7.0) | Playback, playlist control and Android focus | SDK 2.3.0, OS player or decoder | [Sona](https://github.com/moi-meta/moi/tree/main/examples/sona) |
| [moi-metadata 0.5.0](https://github.com/moi-meta/moi-metadata/tree/v0.5.0) | Media tags and embedded artwork | Metadata plugin | [Sona](https://github.com/moi-meta/moi/tree/main/examples/sona) |
| [moi-sound 0.5.0](https://github.com/moi-meta/moi-sound/tree/v0.5.0) | WAV and PCM effects, variation banks, voice priorities and group limits | SDK 2.0.0, native ABI 2 | [Effect banks](https://github.com/moi-meta/moi-sound/blob/v0.5.0/README.md#prepare-variations) |
| [moi-csv 0.4.0](https://github.com/moi-meta/moi-csv/tree/v0.4.0) | Bounded UTF-8 records and spreadsheet export | Scheme, SDK 2.0.0 | [Tally](https://github.com/moi-meta/moi/blob/main/examples/tally/tally/exports.moi) |
| [moi-datetime 0.4.0](https://github.com/moi-meta/moi-datetime/tree/v0.4.0) | Gregorian and Jalali dates with IANA time zones | Scheme, SDK 2.0.0 | [Tally](https://github.com/moi-meta/moi/blob/main/examples/tally/tally/exports.moi) |
| [moi-pdf 0.4.0](https://github.com/moi-meta/moi-pdf/tree/v0.4.0) | A4 tables with selectable Persian and English text | Scheme, SDK 2.0.0 | [Tally](https://github.com/moi-meta/moi/blob/main/examples/tally/tally/exports.moi) |
| [moi-settings 0.5.0](https://github.com/moi-meta/moi-settings/tree/v0.5.0) | Recoverable settings with defaults and one-time Android SharedPreferences import | All targets, SDK 2.16.0 | [Import example](https://github.com/moi-meta/moi-settings/blob/v0.5.0/examples/import/main.moi) |
| [moi-secure-storage 0.4.0](https://github.com/moi-meta/moi-secure-storage/tree/v0.4.0) | Scoped credentials in OS stores | Native, SDK 2.0.0 | [Store and retrieve](https://github.com/moi-meta/moi-secure-storage/blob/v0.4.0/tests/probe/main.moi) |
| [moi-crypto 0.5.0](https://github.com/moi-meta/moi-crypto/tree/v0.5.0) | Incremental SHA-256, binary port checksums, BLAKE2b-256, random bytes and authenticated encryption | Native, SDK 2.0.0 | [Interoperability tests](https://github.com/moi-meta/moi-crypto/blob/v0.5.0/tests/probe/main.moi) |
| [moi-channels 0.4.0](https://github.com/moi-meta/moi-channels/tree/v0.4.0) | Channels, tasks and publish/subscribe | SDK 2.0.0 | [Relay](https://github.com/moi-meta/moi/tree/main/examples/relay) |
| [moi-mpv 6.1.0](https://github.com/moi-meta/moi-mpv/tree/v6.1.0) | Music, video, audio tracks and subtitles via libmpv 0.41.0 on Windows, Linux, macOS and Android | SDK 2.3.0, native ABI 2 | [Sona](https://github.com/moi-meta/moi/tree/main/examples/sona) |
| [moi-spectrum 5.0.0](https://github.com/moi-meta/moi-spectrum/tree/v5.0.0) | Convert HSV to packed RGB | SDK 2.0.0, native ABI 2 | [Palette](https://github.com/moi-meta/moi/tree/main/examples/palette) |
| [moi-swatches 7.0.0](https://github.com/moi-meta/moi-swatches/tree/v7.0.0) | Five-shade ramps and accessible color buttons | SDK 2.0.0, moi-spectrum 5.0.0 | [Palette](https://github.com/moi-meta/moi/tree/main/examples/palette) |

## Use a package

Start in a project directory. The example uses the SDK's default catalog.

```sh
moi search color
moi info moi-swatches
moi add moi-swatches@7.0.0
moi deps . --target windows
```

To upgrade a project from before SDK 0.73.0, use `moi update moi-swatches` or, for a direct Spectrum dependency alone, `moi update moi-spectrum`. See the [native package upgrade guide](https://github.com/moi-meta/moi/blob/main/docs/libraries.md#upgrading-native-plugins).

Import `moi-swatches:swatches` in a `.moi` file. The CLI also pins `moi-spectrum`, which the UI uses for color conversion. Within a running app, `(swatches/ramp 165)` returns a list of five RGB values. Pass one value to `(swatches/hex-color rgb)` or `(swatches/swatch-button key rgb selected? event)`. The button dispatches the event you supply.

Commit `moi.json` alongside your application. Restore its exact pins with `moi deps` on a fresh checkout. Build once with network access to fill the verified package cache. To use moi-mpv offline, build once for each required target to cache its runtime and headers.

## Public catalog

Packages download on demand from GitHub Releases. A fresh SDK installation and default app need none of them. Commit the resulting pins. After the first download the CLI verifies its local cache on every build. Use the live registry for releases published between SDK snapshots.

```sh
moi add moi-icons
moi test .
moi add moi-charts@1.2.0 --registry https://moi-meta.github.io/moi-registry/registry-sdk2.json
moi search --registry https://moi-meta.github.io/moi-registry/registry-sdk2.json
```

Set `MOI_REGISTRY` to the same URL for new releases between SDK versions. Builds use the project lock and do not query the website. The [registry repository](https://github.com/moi-meta/moi-registry) accepts independent submissions.

## Versions and changes

- `moi search` lists all compatible versions. Add a name or description fragment to filter. `--json` provides machine-readable results for search and info. `--target windows`, `--target arm64-v8a` or `--target x86_64` filters compatibility.
- `moi info name@version` and `moi add name@version` select an exact version, including an explicit prerelease. A bare name selects the highest compatible stable SemVer release. The CLI reports conflicts if different packages require different releases of one namespace.
- `moi update` upgrades compatible stable registry roots together, including test dependencies. It skips preview versions, standalone archive pins and packages absent from the chosen index. Existing registry digests must match. A conflict leaves the entire project file unchanged.
- `moi update name` explicitly selects the latest compatible stable version. Use `moi update name@version` for a specific version. An update may also change exact indirect requirements. Direct pins remain fixed until you change them. A digest change under an existing version is rejected.
- `moi remove name` drops that pin and any unused indirect pins. First remove imports and callers. Removing a dependency another package requires fails. To keep an indirect dependency independently, run `moi add name@version` before removing its parent.
- Package changes validate the entire graph and archives before replacing the project file. Failed edits leave the existing pins unchanged. `moi deps` and ordinary builds never select a new version or fetch an index.

## Distribution and terms

Starting with moi 0.61.0, use the built-in [testing toolkit](https://github.com/moi-meta/moi/blob/main/docs/testing.md#testing-an-app). For old media and color pins, [migrate to the current names](https://github.com/moi-meta/moi/blob/main/docs/libraries.md#migrating-media-projects). Historical releases remain on GitHub.

Read the terms for [moi-mpv](https://github.com/moi-meta/moi-mpv/blob/v6.0.0/LICENSE), [moi-spectrum](https://github.com/moi-meta/moi-spectrum/blob/v5.0.0/LICENSE) and [moi-swatches](https://github.com/moi-meta/moi-swatches/blob/v7.0.0/LICENSE). Media builds also carry third-party notices and terms. A registry listing makes no grant of rights.

See [Authoring](https://github.com/moi-meta/moi/blob/main/docs/plugins.md) and [Contributing and running a registry](CONTRIBUTING.md).

## Check release packaging

After building [Palette](https://github.com/moi-meta/moi/tree/main/examples/palette) and [Sona](https://github.com/moi-meta/moi/tree/main/examples/sona) with `--release`, run `moi test --suite package-distribution --target windows` from the SDK root. Repeat with `--target arm64-v8a` or `--target x86_64` for each APK you built. Add `--signed` for signed Android builds. The check inspects notices, native libraries and sample media, then launches any selected Windows builds in smoke mode.
