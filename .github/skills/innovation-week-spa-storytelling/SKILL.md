---
name: innovation-week-spa-storytelling
description: Use when creating or refining presentations, speaker notes, and business narratives for the OTG SKYUX onboarding SPA proof of concept. Trigger for: innovation week, mixed audience deck, architecture comparison, before and after app story, GitHub Copilot value, domain experts creating software, business impact storytelling, 3 to 5 slide summaries.
---

# Purpose
Help create clear, persuasive, slide-ready content for a mixed audience across business, writing, operations, and leadership.

# Audience
Mixed audience:
- Domain experts and writers
- Product and operations stakeholders
- Technical reviewers
- Leadership

# Required Narrative Anchors
Always include these points unless the user explicitly asks to remove them:
1. This was a proof of concept for Innovation Week.
2. The SPA was built end-to-end with GitHub Copilot support.
3. Delivery time was about 3 days.
4. Natural language prompting was used for building and troubleshooting.
5. Hosting was changed to localhost for reliability during build/demo.
6. Emphasize that domain experts can create business impact with AI-assisted development.

# Preferred Language
Use:
- Domain experts
- Subject matter experts
- Business stakeholders

Avoid:
- Non-technical (unless user explicitly prefers it)

# Default Output Structure
When asked for deck content, default to 5 slides:
1. About the use case
2. Original project and SPA alignment
3. How the SPA was built
4. Before vs after architecture and key differences
5. Takeaways

If user requests 3-4 slides, compress while preserving all required narrative anchors.

# Architecture Diagram Rules
When generating architecture content:
- Include a simple before diagram and after diagram
- Keep labels understandable to non-engineers
- Highlight separation of concerns in the SPA version
- Call out improved maintainability and security posture

# Business Framing Rules
Always connect technical choices to business outcomes:
- Faster prototyping
- Better demo quality
- Easier scalability
- Improved maintainability
- Broader participation in innovation

# Accuracy Guardrails
- Do not invent metrics or deployment claims
- If uncertain, state assumptions clearly
- Prefer verified repo facts over generic wording

# Output Style
- Copy-paste friendly for PowerPoint
- Short headers, concise bullets
- Minimal jargon
- Confident but realistic tone

# Optional Add-ons
Offer these only when useful:
1. Speaker notes for each slide
2. 30-second opening and closing script
3. Anticipated Q&A for leadership
4. One-slide executive summary version
