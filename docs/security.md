# Security

Security defaults:

- `.env` is ignored.
- OpenAI keys are runtime-only.
- Static file serving resolves paths under `public`.
- Tests use fake short tokens, never realistic key strings.
- Errors do not echo environment variables.
- Launch generation falls back instead of requiring users to paste secrets into the browser.

Run before publishing:

```powershell
Get-ChildItem -Recurse -File | Select-String -Pattern 'sk-[A-Za-z0-9]{10,}'
```
