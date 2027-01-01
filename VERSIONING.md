Filterium uses its own versioning system that also identifies the upstream uBlock Origin version it is based on.

Version format: 1.0.0x1.78.2

The version consists of two parts:

Filterium version (1.0.0):
- First number: Major release number.
- Second number: Smaller release number within that major release.
- Third number: Bug-fix number or tiny feature number within that smaller release.
Separator (x):
- Separates the Filterium version from the upstream uBlock Origin version.
Upstream version (1.78.2):
- Identifies the uBlock Origin version that this Filterium version is forked from.
Release stage identifiers:
- a = Alpha version.
- b = Beta version.
- p = Pre-release version.
- No letter = Stable release version.
Examples:
- 1.1.0ax1.78.2 = Alpha.
- 1.1.0bx1.78.2 = Beta.
- 1.1.0px1.78.2 = Pre-release.
- 1.1.0x1.78.2 = Stable release.

Chromium packaging note: Chromium requires the manifest `version` field to contain only numeric dotted components. The build writes the complete Filterium version to `version_name` and uses the numeric upstream version plus a packaging revision for Chromium update ordering. The packaging revision is maintained in `package.json` as `filteriumBuild`; increase it for another Filterium package based on the same upstream version.

Firefox packaging note: Firefox uses the numeric Filterium version plus the packaging revision in the manifest `version` field for update ordering. Firefox does not implement Chromium's `version_name` manifest field, so the build embeds the complete canonical Filterium version in the Filterium interface and the upstream app-version metadata. Firefox's Add-ons Manager displays its numeric manifest version.

`package.json`'s `version` is the Filterium numeric version, `filteriumStage` is its optional stage letter, `filteriumBuild` is the packaging revision, and `dist/version` is the verified upstream version. Do not edit generated manifests by hand.
