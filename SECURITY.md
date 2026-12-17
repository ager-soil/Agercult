# Security Policy

## Supported versions

Security fixes are intended for the latest version deployed from the `main` branch. Agercult is a browser-based progressive web app; users should keep the app and their browser up to date and reload the site periodically to receive the latest deployed release.

## Reporting a vulnerability

Please report suspected security vulnerabilities privately. Do not publish exploit details, credentials, API keys, personal information, or proof-of-concept code in a public issue or discussion.

1. If GitHub's **Report a vulnerability** option is available in this repository's **Security** tab, use it to create a private vulnerability report.
2. If private vulnerability reporting is not enabled, contact the repository maintainer privately through the maintainer's GitHub profile: https://github.com/ager-soil. Do not open a public issue for an unpatched vulnerability.

Please include, where possible:

- A concise description of the issue and its potential impact.
- The affected page, feature, file, or commit.
- Reproduction steps and a minimal proof of concept that does not access another person's data or disrupt the service.
- Browser, operating system, and relevant version information.
- Any suggested mitigation.

Please allow maintainers reasonable time to investigate and prepare a fix before making details public. We will acknowledge and assess reports as soon as practical; no fixed response or remediation SLA is currently promised. There is currently no published bug-bounty programme.

## Responsible disclosure expectations

When researching or reporting a potential issue:

- Test only accounts, devices, data, and environments that you own or have explicit permission to test.
- Do not access, modify, delete, or retain other users' data.
- Do not perform denial-of-service tests, destructive testing, spam, or actions that could impair availability.
- Do not attempt social engineering, phishing, or physical attacks.
- Stop testing and report the issue privately if you encounter sensitive data.

## Application security and data handling

Agercult is designed as a local-first PWA and does not currently require an application account or its own application server. This does not mean that all information always remains on the device:

- Farm records are stored in the browser's IndexedDB.
- Optional AI features communicate with Google Gemini. AgerBot may send a selected crop image; Expert Chat may send farm context when the user enables that option.
- Other features may contact external providers for weather, geocoding, soil, map, or imagery data.
- The user-provided Gemini API key is stored locally. PIN protection uses browser cryptography (PBKDF2 and AES-GCM); without PIN protection, the app's key-storage feature does not encrypt the key.
- Exported backups are JSON files and are not encrypted by the app. They may contain farm records and photos. The Gemini API key is excluded from backups.

Users should protect their devices, use PIN protection for the Gemini key, review AI/context-sharing controls, and store exported backups securely.

## Out of scope

Issues that exist solely in third-party services, browser engines, operating systems, or hosting providers should be reported to the relevant provider. Agercult-specific integration or configuration problems may still be reported if they create a security impact in this application.
