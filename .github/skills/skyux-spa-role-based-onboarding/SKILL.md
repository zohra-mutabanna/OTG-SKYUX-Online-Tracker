---
name: skyux-spa-role-based-onboarding
description: Use when implementing role-based onboarding dashboards in SKYUX/Angular with manager, mentor, and new team member experiences, including checklist persistence and team relationship views. Trigger for: role checklist, manager mentor employee dashboard, team context, supervisors, onboarding workflow.
---

# Purpose
Capture best practices for role-based onboarding UX from the OTG SKYUX SPA.

# Use This Skill For
- Building role-aware dashboard features
- Designing signup flows with relationship assignment
- Persisting per-user checklist progress
- Showing manager/mentor/team context

# Best Practices
1. Make role logic explicit and typed.
- Use a strict role union (manager, mentor, new_team_member).
- Drive UI branching from role instead of ad-hoc flags.

2. Keep signup dependency rules clear.
- Mentor and new team member require manager assignment.
- New team member requires mentor assignment.
- Load supervisors from a public, filtered endpoint.

3. Personalize checklist by role.
- Maintain role-to-checklist mapping in one place.
- Provide a safe fallback checklist for unknown states.

4. Persist checklist state per user.
- Use a user-scoped storage key.
- Normalize stored array length to current checklist size.
- Recover gracefully from invalid JSON.

5. Render team context from shared user data.
- New team member: show assigned manager and mentor.
- Mentor: show assigned team members.
- Manager: show direct reports and related hierarchy.

6. Keep UX resilient when data is unavailable.
- Use empty-state messages when no assignments exist.
- Preserve app usability even if optional data fails to load.

# Implementation Checklist
- Add role-checklist map and getChecklist() helper.
- Add helper methods for managerName(), mentorName(), and report lists.
- Add per-user checklist storage key and state load/persist methods.
- Add supervisor pre-load and sort for signup dropdowns.
- Keep validation messages role-specific and actionable.

# Anti-Patterns To Avoid
- Hardcoding role strings across templates/components.
- Storing one global checklist state for all users.
- Treating missing team assignments as runtime errors.
- Mixing signup validation logic directly in templates.

# Output Requirements When Applying This Skill
- Call out role behavior for manager, mentor, and new team member.
- Describe checklist persistence behavior and storage scope.
- Include empty-state behavior for unassigned teams.
