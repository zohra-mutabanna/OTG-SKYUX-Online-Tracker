# OTG 2026 Go-Live Checklist

**Purpose:** Final verification before production deployment  
**Estimated Time:** 15-20 minutes  
**Owner:** DevOps / Engineering Lead

---

## **Phase 1: Environment Setup** (5 minutes)

### Backend Environment

- [ ] **Database Connection**
  - Firestore project created in Firebase
  - Service account credentials valid (`backend/serviceAccountKey.json` exists)
  - Test: `curl http://localhost:3000/api/health` → returns `{"status": "ok"}`

- [ ] **API Key Configuration**
  - `FIREBASE_API_KEY` set in `backend/.env`
  - Value matches Firebase project settings → **Project Settings** → **Web API Key**
  - Test: Try login without key → should get "Unauthorized" error (fail-closed)

- [ ] **CORS Configuration**
  - `FRONTEND_URL` set in `backend/.env` (e.g., `http://localhost:3000` or `https://otg2026.onrender.com`)
  - Backend CORS policy includes frontend origin
  - Test: Frontend can fetch from `/api/health` without 403 error

- [ ] **Email Service** (SendGrid — if used)
  - `SENDGRID_API_KEY` set in `backend/.env` (if forgotten-password enabled)
  - Test: Trigger password reset → should not error in backend logs

- [ ] **Node Environment**
  - `NODE_ENV=production` (for production) or `development` (for staging)
  - `PORT` matches deployment port (default: 3000)

### Frontend Environment

- [ ] **SKY UX Build**
  - Run `npm run build` in `skyux-spa-otg-skyux/` → completes without errors
  - Output folder exists: `skyux-spa-otg-skyux/dist/`
  - File size reasonable (< 5MB total)

- [ ] **API Endpoint Configuration**
  - Frontend knows backend API URL
  - Check `skyux-spa-otg-skyux/src/app/shared/otg-api.service.ts`:
    - `private apiBase = 'http://localhost:3000/api'` (or production URL)
    - Rebuild after any URL changes

- [ ] **OpenSSL Compatibility**
  - If running on Node 18+: `NODE_OPTIONS=--openssl-legacy-provider` set
  - Verify in `package.json` scripts or `.npmrc`

---

## **Phase 2: Security Validation** (5 minutes)

- [ ] **Authentication: Bearer Token Enforcement**
  - Test: `curl http://localhost:3000/api/users` (no auth header)
    - Expected: `401 Unauthorized`
  - Test: POST request to login with valid credentials
    - Expected: Response includes `idToken` (not custom token)
    - Response format: `{"token": "eyJ...", "tokenType": "idToken", "uid": "..."}`

- [ ] **Authorization: Role-Based Access Control**
  - Test manager login: Should see team members on dashboard
  - Test employee login: Should only see own checklist
  - Test: POST to `/api/admin/clear-*` as non-manager
    - Expected: `403 Forbidden` (role check fails)

- [ ] **Public Endpoints Accessible**
  - Test: `GET /api/public/supervisors` (no auth required)
    - Expected: List of managers/mentors (200 OK)
  - Test: `POST /api/auth/login` (no auth required)
    - Expected: Login endpoint works for unauthenticated requests
  - Test: `GET /api/health` (no auth required)
    - Expected: `{"status": "ok"}`

- [ ] **Session Validation**
  - Frontend: Check `otg-api.service.ts` method `hasValidSession()`
    - Should verify both token AND user are present
  - JavaScript: Open DevTools → **Application** → **Session Storage**
    - Should see `authToken` (JWT) and `currentUser` (JSON object)
    - After logout: Both should be cleared

- [ ] **Input Validation**
  - Test login with invalid email: `"not-an-email"`
    - Expected: Frontend rejects before API call
  - Test signup with password < 6 characters: `"abc"`
    - Expected: Frontend rejects; button disabled

---

## **Phase 3: Service Connectivity** (5 minutes)

### Local Integration Test

**Setup (in separate terminals):**

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm start
```
Expected output:
```
✅ Firebase Admin SDK initialized
✅ Backend server running on port 3000
```

**Terminal 2 - Frontend:**
```bash
cd skyux-spa-otg-skyux
npm install
npm start
```
Expected output:
```
[ng] Serving from ...
[ng] ✔ Compiled successfully
```

**Terminal 3 - Browser:**
```bash
# Open http://localhost:3000 in browser
```

### End-to-End Flow Test

1. **Login as Manager**
   - [ ] Enter valid manager credentials
   - [ ] Click Login
   - [ ] Expected: Redirect to Dashboard (no errors)
   - [ ] Check console (F12): No 401/403/500 errors

2. **View Dashboard**
   - [ ] Team members list visible (if test data exists)
   - [ ] Can refresh page without logout
   - [ ] Session Storage shows valid token + user

3. **Attempt Unauthorized Access**
   - [ ] Open DevTools → **Console**
   - [ ] Paste: `sessionStorage.removeItem('currentUser')`
   - [ ] Refresh page
   - [ ] Expected: Auto-logout to login page
   - [ ] Verify: Session validation caught tampering

4. **Logout**
   - [ ] Click Logout button
   - [ ] Expected: Redirect to login; Session Storage cleared
   - [ ] Try back button: Should not return to dashboard

5. **Login as Employee** (if test account exists)
   - [ ] Enter employee credentials
   - [ ] Expected: Dashboard loads with employee-only view
   - [ ] Try accessing manager endpoints: Should fail (role-based)

---

## **Phase 4: Test Suite Validation** (3 minutes)

**Run Security Contract Tests:**

```bash
npm test -- backend-security-contract.test.js
```

Expected output:
```
PASS tests/unit/backend-security-contract.test.js
✓ Protected route expectations (2/2 passing)
✓ Public route expectations (2/2 passing)
✓ Token response semantics (2/2 passing)
✓ Authorization rules (2/2 passing)

Test Suites: 1 passed, 1 total
Tests: 8 passed, 8 total
```

- [ ] **All 8 tests passing**
- [ ] No warnings in output
- [ ] Run time < 30 seconds

---

## **Phase 5: Production Readiness** (2 minutes)

### Deployment Checks

- [ ] **Environment Variables Documented**
  - Create `backend/.env` from `backend/.env.example`
  - All required variables filled in:
    - `FIREBASE_API_KEY` ✅
    - `FRONTEND_URL` ✅
    - `PORT` ✅
    - `NODE_ENV` ✅
    - `SENDGRID_API_KEY` (if email enabled) ✅

- [ ] **Secrets Not Committed**
  - `.gitignore` includes:
    - `backend/.env`
    - `backend/serviceAccountKey.json`
  - Run: `git status` → No secret files showing

- [ ] **Build Artifacts Excluded**
  - `.gitignore` includes:
    - `node_modules/`
    - `skyux-spa-otg-skyux/dist/`
    - `.cache/`

- [ ] **Package Dependencies Locked**
  - `package.json` and `backend/package.json` are consistent
  - `package-lock.json` files exist (if using npm)
  - No `npm audit` warnings at HIGH/CRITICAL level

### Documentation

- [ ] **README.md Updated**
  - Deploy instructions clear
  - Environment variables documented
  - Troubleshooting section present

- [ ] **BACKEND_SETUP.md Reviewed**
  - All instructions accurate
  - No outdated references
  - Service account setup clear

---

## **Phase 6: Rollback Plan** (2 minutes)

- [ ] **Database Backup Created**
  - Firestore: Automated backups enabled in GCP Console
  - Backup retention: Minimum 7 days

- [ ] **Previous Version Tagged**
  - Git tag created: `git tag v1.0.0-prod`
  - Pushed to remote: `git push origin v1.0.0-prod`
  - Can revert to this tag if critical issues occur

- [ ] **Monitoring Configured**
  - Backend error logs accessible (Firebase, Heroku, or GCP logs)
  - Frontend error tracking setup (if using Sentry / New Relic)
  - Health check endpoint (`/api/health`) monitored by uptime service

---

## **Sign-Off Checklist**

| Role | Name | Date | Status |
|------|------|------|--------|
| Engineering Lead | _____ | _____ | ⬜ Approve |
| DevOps / Infra | _____ | _____ | ⬜ Approve |
| QA / Testing | _____ | _____ | ⬜ Approve |
| Product Owner | _____ | _____ | ⬜ Approve |

---

## **Post-Go-Live** (First 24 Hours)

- [ ] Monitor backend logs for errors
- [ ] Check user login success rate (target: > 95%)
- [ ] Verify team roster is accurate
- [ ] Test email notifications (if enabled)
- [ ] Daily standup: No critical issues reported

---

## **Support Contacts**

- **Backend Issues:** Backend team / DevOps
- **Frontend Issues:** Frontend team
- **Firebase Issues:** Firebase support console
- **Firestore Data:** Database admin

---

**Go-Live Approved By:** ________________________________  
**Date:** ________________________________  
**Environment:** ⬜ **Staging** | ⬜ **Production**

---

**Notes:**
```
[Space for deployment notes]




```
