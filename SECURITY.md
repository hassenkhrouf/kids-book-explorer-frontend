# Security policy

## Supported versions

This is a portfolio project. Only the latest commit on the default branch is
maintained; older commits are not patched.

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

- Use GitHub's private vulnerability reporting:
  **Security → Report a vulnerability** on this repository.
- Or email **hassen.khrouf@gmail.com** with a short description, reproduction
  steps and the affected URL or file.

You can expect an acknowledgement within 7 days. If the report is valid, a fix
will be prepared and you will be credited in the advisory unless you prefer
otherwise.

## Scope

In scope:

- Authentication or authorization bypasses
- Injection, XSS, SSRF or path traversal in the application code
- Secrets committed to the repository
- Dependency vulnerabilities that are reachable from the running app

Out of scope:

- Findings that only apply to the free-tier hosting provider
- Missing headers or rate limits on a demo deployment with no real user data
- Automated scanner output with no demonstrated impact
- Denial of service through bulk requests

## Data

The demo stores books added by visitors in the browser's `localStorage`. No
personal data is collected, transmitted or persisted on a server.
