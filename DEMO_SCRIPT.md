# OTG 2026 Manager Demo Script

**Objective:** 3-5 minute walk-through demonstrating role-based onboarding dashboard  
**Audience:** Blackbaud managers/stakeholders  
**Talking Points Focus:** Security, role clarity, team visibility

---

## Pre-Demo Checklist (Before You Start)

- [ ] Backend running in local demo mode: `cd backend && npm run start:demo` (see Terminal 1 output)
- [ ] Frontend running: `cd skyux-spa-otg-skyux && npm start` (see Terminal 2 output)
- [ ] Browser tab open: `http://localhost:4200`
- [ ] Test account ready (provided by admin):
  - Email: `manager.demo@otg.local`
  - Password: `DemoPass123!`
  - Role: **Manager** (so you can see team assignments)

---

## Demo Flow (3-5 minutes)

### **Slide/Section 1: Login Screen** (30 seconds)

*Show the login page*

**Talking Points:**
- "This is OTG 2026 — our role-based onboarding application"
- "For this session, we are in LOCAL DEMO MODE with local-only mock authentication"
- "Three roles: Manager (team oversight), Mentor (guidance), Employee (checklist)"

**Demo Action:**
1. Navigate to `http://localhost:4200` (if not already there)
2. Show email input field (highlight it's validated for proper format)
3. Mention: "Password must be 6+ characters — security best practice"

---

### **Slide/Section 2: Sign-Up Flow** (45 seconds)

**Talking Points:**
- "New employees can self-onboard"
- "Assign a mentor from the public supervisor list (pre-populated)"
- "Role-based supervisors: Each role type sees only relevant mentors"

**Demo Action (if testing with signup — use a new test account):**
1. Click **"New User? Sign Up"**
2. Show email validation (must be valid email format)
3. Show password field (highlight 6+ character requirement)
4. Show role selector (highlight "Mentor" field is required for managers/mentors)
5. Click **"Load Supervisors"** — show list of available managers/mentors
6. Complete signup (don't submit yet; show the flow)

**OR if logging in directly:**
1. Enter manager credentials
2. Click **"Login"**
3. Show success message and redirect (next section begins)

---

### **Slide/Section 3: Manager Dashboard** (2-3 minutes)

*After successful login, you're on the Dashboard*

**Talking Points:**
- "Welcome to your team view"
- "Only managers see this dashboard — privacy by role"
- "Each employee has a secure checklist only they can modify"

**Dashboard Tour:**

#### **3a: Team Context (Top Section)**
- Show: "Manager Name" (your login name)
- Show: "Your Team" list with employee names/roles
- **Talking Point:** "Real-time team roster — only your direct reports visible"

#### **3b: New Employee Assignment (Middle Section)**
- Show "Assign New Employee" form
- Fields:
  - Email: Pre-validated format
  - Name: Required field
  - Manager/Mentor: Role-based selector (pre-populated from public list)
  - Add button
- **Talking Point:** "Self-serve team expansion — takes 10 seconds per employee"

**Demo Action:**
1. Browse the "Your Team" list (scroll if needed)
2. Show employee names + roles (if any exist)
3. Explain: "Click any employee name to see their onboarding checklist"

#### **3c: Employee Checklist (Bottom Section)**
- Show fetched employee checklist (tasks like "Complete paperwork", "Read handbook", etc.)
- **Talking Point:** "Each employee has their own checklist — managers can view but can't force changes (privacy)"
- Show checklist structure:
  - Checkbox column (✓ = done)
  - Task name
  - Notes section
- **Talking Point:** "Employees track progress; managers ensure progress happens"

**Demo Action (if employee data exists):**
1. Select an employee from "Your Team"
2. Show their checklist load (highlight: takes 1-2 seconds, secure API call)
3. Show "No tasks added yet" or actual tasks
4. Mention: "New employees can add tasks via their own dashboard"

---

### **Slide/Section 4: Security Architecture** (30 seconds)

*Optional deeper dive for technical stakeholders*

**Talking Points:**
- "In this local demo, API calls are handled by a local mock backend only"
- "In production, API calls are secured with Firebase ID tokens verified server-side"
- "Managers can only view their own team — role-based access control enforced"
- "Self-only checklist access: You can't see another manager's team"
- "No credentials stored in browser — all secure server-side"

**Show in browser console (optional):**
1. Open DevTools (F12)
2. Go to **Application** → **Session Storage**
3. Show: `authToken` (JWT token) and `currentUser` (user object)
4. **Talking Point:** "Session data expires when you close the browser — secure by default"

---

### **Slide/Section 5: Logout** (15 seconds)

**Demo Action:**
1. Click **"Logout"** button (top right, if exists)
2. Confirm redirect to login page
3. **Talking Point:** "Session cleared — next login requires fresh authentication"

---

## **Q&A Talking Points**

### **Q: What if I forget my password?**
**A:** "In local demo mode, use the provided demo credentials. In production, the forgot-password flow sends a secure reset email."

### **Q: Can employees see other employees' checklists?**
**A:** "No. Each employee only sees their own. Mentors and managers see their assigned team."

### **Q: How is this different from email-based tracking?**
**A:** "Real-time visibility. No email chains. Audit trail. Encrypted authentication. Scalable to 1000+ employees."

### **Q: What happens if someone tries to hack the system?**
**A:** 
- Failed login attempts show generic "Invalid credentials" (no user enumeration)
- Bearer tokens expire after Firebase session timeout
- All API calls validated on server (can't bypass in browser)

### **Q: Is this GDPR/SOC2 compliant?**
**A:** "This local demo environment is for functional demonstration only. Production uses Firebase-verified ID tokens and encrypted data paths."

---

## **Post-Demo Next Steps**

- [ ] Collect feedback from stakeholders
- [ ] Confirm manager email list for batch invites
- [ ] Set go-live date (recommend: end of sprint)
- [ ] Run security audit on staging environment (if not done)

---

## **Demo Environment Notes**

- **Frontend URL:** `http://localhost:4200` (local demo)
- **Backend API:** `http://localhost:3000/api` (local demo)
- **Test Data:** Local demo users built in (`manager.demo@otg.local`, `mentor.demo@otg.local`, `employee.demo@otg.local`)
- **Reset:** Can clear test data via **Admin Settings** (requires manager + admin token)

---

## **Troubleshooting During Demo**

| Issue | Fix |
|-------|-----|
| Login fails | Check backend demo server is running (`npm run start:demo` in `backend/` folder) |
| Checklist doesn't load | Refresh page (F5) — session may have expired |
| Team list empty | Admin needs to create test employees first |
| Styling looks odd | Clear browser cache (Ctrl+Shift+Del) |
| "Unauthorized" error | Session expired — log out and log back in |

---

## **Success Criteria**

✅ Manager successfully logs in  
✅ Dashboard shows team members  
✅ Can view employee checklist (if test data exists)  
✅ No errors in browser console (F12)  
✅ Logout works (clears session)  

**If all ✅, demo successful!**
