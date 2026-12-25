# Security Policy

## Supported Versions

Only the latest code on the `main` branch and deployed at [byphongphan.com](https://byphongphan.com) receives security fixes.

## Reporting a Vulnerability

Do **not** open a public GitHub issue or discussion for security vulnerabilities.

Send details privately to **phongphanq089@gmail.com** with:

- Type of issue (e.g., XSS, auth bypass, SSR/API data exposure, vulnerable dependency)
- Steps to reproduce (minimal code, request, or screenshot)
- Potential impact
- Suggested fix, if available

## Response Timeline

- **Acknowledgment:** within 48 hours
- **Triage:** within 3–5 business days
- **Fix & disclosure:** prioritized by severity, coordinated privately before publishing details

## Scope

**In scope:**

- Production site at [byphongphan.com](https://byphongphan.com)
- Source code in [github.com/phongphanq089/byphongphan.com](https://github.com/phongphanq089/byphongphan.com) (including the Admin CMS, server functions, and database layer)
- Registry manifests published under `public/r/`
- Direct dependencies with exploitable vulnerabilities affecting this project

**Out of scope:**

- Forked or self-hosted copies
- DoS/DDoS testing against hosting or CDN providers (Netlify, Cloudflare)
- Social engineering, phishing, or physical attacks
- Vulnerabilities in external third-party services

## Security Basics for Contributors

- Never commit `.env` files, API keys, tokens, session secrets, or database credentials.
- Validate all inputs on the server — client-side validation is for UX only.
- Enforce authentication and authorization server-side for every Admin CMS mutation and protected route.
