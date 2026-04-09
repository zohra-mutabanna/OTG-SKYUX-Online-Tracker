---
name: skyux-spa-auth-session-hardening
description: Use when implementing or reviewing SKYUX SPA authentication, session management, logout, route guards, and token/user validation for OTG onboarding flows. Trigger for: sign in, sign up, session storage, hasValidSession, clearSession, unauthorized redirect, auth hardening.
---

# Purpose
Capture the SPA auth/session best practices used in the OTG SKYUX implementation.

# Use This Skill For
- Login and signup flow changes
- Session persistence and logout behavior
- Route entry checks for protected screens
- Handling 401/403 API responses

# Best Practices
1. Validate both token and user object together.
- Treat the session as invalid if either token or user is missing.
- Clear both values on any parse/validation failure.

2. Normalize and validate auth payloads before saving.
- Accept only known roles.
- Require non-empty id, email, username, and token.
- Reject malformed auth responses and fail closed.

3. Fail safely on auth errors.
- Return user-friendly messages for login/signup failures.
- Clear session when protected API calls return 401/403.
- Redirect to sign-in when protected page initialization fails.

4. Keep storage scoped to session where possible.
- Use sessionStorage for auth token and current user.
- Use per-user keys for user-specific state.

5. Keep signup validation explicit and role-aware.
- Enforce password length and required fields.
- Require manager for mentor/new team member.
- Require mentor for new team member.

# Implementation Checklist
- Add hasValidSession() that verifies both token and current user.
- Ensure clearSession() removes all session artifacts.
- Validate response token + normalized user before saveSession().
- On protected component load, redirect if session is invalid.
- On logout, clear session first and then navigate to sign-in.

# Anti-Patterns To Avoid
- Checking token only without validating user payload.
- Leaving stale user data after token expiration.
- Storing auth state in localStorage for shared-device scenarios.
- Allowing unknown role strings into the client model.

# Output Requirements When Applying This Skill
- Summarize auth flow changes in plain language.
- Call out any behavior changes in login, logout, and redirect logic.
- Note migration risks if storage keys are changed.
