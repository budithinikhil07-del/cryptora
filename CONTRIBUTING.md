# Contributing to CRYPTORA

Thank you for contributing to **CRYPTORA**!

## Core Security & Privacy Principles

All contributions must uphold CRYPTORA's privacy guarantees:

1. **Zero Password Transmission**: Never send user passwords, full hashes, or comparison inputs to any backend route, analytics endpoint, or AI service.
2. **Cryptographic Randomness**: Always use `crypto.getRandomValues()` with unbiased selection for password/passphrase generation—never `Math.random()`.
3. **No Secrets in Client Code**: API keys and server configuration belong strictly in server-side environment variables.
4. **Honest Claims**: Never fabricate security metrics or claim that a negative breach check guarantees a password was never exposed.

## Development Workflow

```bash
npm install
npm run typecheck
npm test
npm run lint
npm run build
```

Please ensure all tests, typechecks, and production builds pass before opening a pull request.
