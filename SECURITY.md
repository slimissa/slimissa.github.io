# Security

## Reporting a problem

Please email **slimissabara@gmail.com** with what you found and how to reproduce it. You can also use GitHub's private vulnerability reporting on this repository. I will answer within a week. Please do not open a public issue for a security problem.

The same contact is published at [`/.well-known/security.txt`](https://slimissa.github.io/.well-known/security.txt).

## What is in scope

This repository and the site it publishes: the build tools, the GitHub Actions workflows, and the pages at <https://slimissa.github.io>. The site is static: no server code, no forms, no accounts, no cookies.

## How the repository is protected

- Every action is pinned to a full commit SHA; Dependabot proposes updates weekly.
- Workflows start with no permissions and each job asks only for what it needs. Deploys use OIDC, with no stored tokens.
- Dependencies install with `npm ci --ignore-scripts`, and `npm audit signatures` checks registry signatures on every run.
- gitleaks, CodeQL and zizmor run on every push; dependency review runs on every pull request.
- Every page carries a Content-Security-Policy built from hashes, with no `unsafe-inline`.

## Scorecard checks this repository does not pass, on purpose

This is a one-person repository, so a few [OpenSSF Scorecard](https://scorecard.dev) checks cannot be met honestly:

- **Code-Review** and **Branch-Protection (reviews)**: there is no second maintainer to approve changes.
- **Contributors**: the check looks for contributors from several organisations.
- **Signed-Releases** and **Packaging**: the site is deployed, not released as a package.
- **Fuzzing**: there is no parser or input-handling code that would benefit from it.
- **Maintained**: scores 0 until the repository is 90 days old (from March 2027 it counts recent commits).
- **Vulnerabilities**: one moderate advisory (glob, GHSA-c6wh-w8c3-cv3g) sits in a development-only
  dependency of Lighthouse CI. It never reaches the published site, the vulnerable code path (braces
  in a root path) does not occur here, and the alert is dismissed as a tolerable risk with that reason.
