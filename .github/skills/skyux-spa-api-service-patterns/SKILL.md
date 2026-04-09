---
name: skyux-spa-api-service-patterns
description: Use when creating or refactoring Angular services for SKYUX SPA API calls, request timeout handling, endpoint selection, input normalization, and backend error mapping. Trigger for: otg api service, centralized fetch, abort controller, request timeout, normalizeUser, resolveErrorMessage.
---

# Purpose
Capture the API service design best practices from the OTG SKYUX SPA.

# Use This Skill For
- Building or updating service-layer HTTP logic
- Migrating direct component calls into a shared service
- Hardening error handling and response parsing
- Environment-aware endpoint selection

# Best Practices
1. Centralize network access in one service.
- Components should call service methods, not fetch directly.
- Keep endpoint paths and headers in one place.

2. Enforce request timeout with AbortController.
- Set a bounded timeout for all calls.
- Translate abort errors into clear user-facing messages.

3. Normalize all backend payloads.
- Parse JSON defensively.
- Validate required fields and role values.
- Return typed, sanitized objects only.

4. Separate public and protected endpoint calls.
- Add auth header only when required.
- Use one request helper with includeAuth toggle.

5. Keep host switching explicit and deterministic.
- Resolve local vs remote base URL from hostname rules.
- Avoid scattering base URLs across components.

6. Map backend errors to safe UI messages.
- Prefer backend message when safe.
- Fallback to stable generic text.
- Never throw raw server internals to the UI.

# Implementation Checklist
- Create one request() helper for headers, auth, timeout, and fetch options.
- Add tryParseJson() helper to avoid parse crashes.
- Add normalizeUser() and readSafeString() for payload safety.
- Keep signIn/signUp/getAllUsers/getPublicSupervisors in service layer.
- Return safe defaults (for example, empty arrays) on recoverable failures.

# Anti-Patterns To Avoid
- Fetch calls duplicated across components.
- Unbounded network requests without timeout.
- Blindly trusting server payload shape.
- Repeating base URL logic in multiple files.

# Output Requirements When Applying This Skill
- List impacted API methods and endpoint behavior.
- Note any auth-header changes for protected routes.
- Explain user-visible error-message changes.
