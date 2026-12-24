# Security Policy

## Reporting a Vulnerability

Report a suspected vulnerability privately through GitHub's private
vulnerability reporting: open the repository's **Security** tab and choose
**Report a vulnerability**. Please do not open a public issue for an
undisclosed vulnerability.

Include the affected version or commit, a description, and reproduction steps.
You will receive an acknowledgement, and a fix or mitigation will be coordinated
before public disclosure.

## Supported Versions

The validator Action is versioned by git tag (for example `v2.0.0`), with a
moving major tag (`v2`). The newest released major line receives fixes.

## Supply Chain

- Every GitHub Action this repository uses is pinned to a full 40-character
  commit SHA. The `pin-check` job in `.github/workflows/ci.yml` enforces this
  on every pull request.
- The composite Action installs its dependencies with `npm ci --ignore-scripts`
  from the committed `package-lock.json`.
- The vendored MIF schemas under `.github/schema/` are checksum-pinned in
  `.github/VENDOR.lock`. The `MIF Vendor Check` job fails when they drift.
