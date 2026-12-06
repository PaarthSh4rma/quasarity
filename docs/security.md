# Trust and privacy

Single-player answers, scores and saved data are visible and editable in the browser. They are not evidence of competitive performance. A future competitive service must own question selection, clocks, validation and scoring and enforce replay/abuse protections.

No analytics, external fonts, cookies, credentials or user identifiers. Text is rendered through React escaping; never inject imported HTML. Reject oversized answers, unknown snapshot versions and invalid state. Only explicitly linked source pages leave the site. Configure CSP/security headers on the static host (docs/deployment.md). Never commit .env files or tokens.
