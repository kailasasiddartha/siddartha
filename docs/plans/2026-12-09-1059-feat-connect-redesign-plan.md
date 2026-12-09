---
title: Redesign Let's Connect as an Open Spotlight Stage
type: feat
date: 2026-12-09
status: approved
deepened: false
---

## Problem Frame

Visitors finish scrolling through balanced portfolio sections—an open dot-grid Hero, a focused capabilities switcher, a two-column education runway, and an editorial milestone log—and reach `Let's Connect`, which currently packs nested topic tiles, twin clock widgets, a response strip, and boxed social cards into tight boxes. The closing section needs to mirror the portfolio's spacious Hero language while giving visitors an effortless, interactive way to initiate contact without forms, terminal UIs, or visual clutter.

## Product Contract

### Requirements

1. **Open Dot-Grid & Pointer Illumination Stage**: Render an edge-to-edge open canvas on a subtle dot-grid backdrop with a smooth pointer-tracked blue radial glow, fading cleanly on leave and gracefully resting as a soft ambient center glow on touch devices or when reduced motion is enabled.
2. **Hero-Matched Availability & Display Centerpiece**: Anchor the stage with a compact availability status badge, a display headline tuned to the section rhythm, and an oversized pill centerpiece showing the contact email beside a sliding circular launch icon.
3. **Interactive Intent Pills (No Forms)**: Provide four selectable focus pills (`Hackathon Teams`, `AI & Agentic Prototypes`, `Full-Stack Web Apps`, `Systems & Security`) positioned in an open horizontal strip. Selecting a pill switches an inline greeting nuance and dynamically builds the `mailto:` subject and starter prompt; clicking an active pill again clears it back to a general reach-out state.
4. **One-Tap Actions & Inline Confirmation**: Include quiet pill buttons beneath the primary CTA for **Copy Email** (switching inline to a confirmation state with an automatic reset), **GitHub**, and **LinkedIn**.
5. **Project Context Handoff**: Preserve seamless entry from a project detail dialog's **Discuss Build** action by automatically pre-selecting the closest intent pill, shaping the email subject around that project, and surfacing a removable **Re: \<Project Title\>** chip above the headline.
6. **Quiet Context Footer Strip**: Replace nested location/clock cards with a calm single-line metadata row displaying live **Hyderabad, India (IST)** local time alongside academic/community context (**GRIET · GDGoC GRIET**).
7. **Theme & Accessibility Parity**: Support both light and dark themes cleanly with accessible focus rings, keyboard toggle semantics (`aria-pressed` / live feedback announcements), mobile-friendly wrapped pill rows, and `prefers-reduced-motion` fallbacks.

### Key Decisions

- **Open Stage Over Bento Cards**: Chosen to echo the Home Hero's breathing room and signature pill CTA rather than introducing another card grid at the end of the page.
- **No Input Forms or Command UI**: Keeps outreach friction near zero through single-click intent selection and direct `mailto:` / clipboard actions, aligning with earlier rejections of multi-field note compositors and terminal search bars.
- **Hover Spotlight & Tactile Feedback**: Uses cursor tracking and circular icon slide physics on the primary pill to preserve interactive polish without multi-card chrome.

### Scope Exclusions

- No multi-field contact inputs, message textareas, or radio-group forms.
- No terminal prompts, `Ctrl+K` search bars, chat widgets, or scroll-rail overlays.
- No changes to other sections' pacing, typography, or interactive project previews.

## Approach Comparison

| Direction | Match with Portfolio | Visual Density | Outcome |
| --- | --- | --- | --- |
| **A. Open Spotlight Stage** | Directly mirrors Home Hero opening | Lowest (open canvas + single CTA strip) | **Selected** |
| **B. Tabbed Intent Switcher** | Mirrors About Focus Explorer | Medium (single bordered explorer box) | Passed — keeps closing band card-bound |
| **C. Asymmetric Split + Hairline Rows** | Editorial contrast | Low–Medium | Passed — less recognizable Hero symmetry |

## Open Questions & Risks

- **Email Client Availability**: Direct `mailto:` links depend on visitors having a configured mail handler; pairing the main CTA with a dedicated one-tap **Copy Email** pill ensures instant fallback for webmail users.
- **Footer Consolidation**: Moving external link descriptions and dual timezone comparison boxes into quiet pills and one local time line assumes visitors do not need timezone arithmetic directly inside the portfolio footer.

## Ready for Planning Check

- [x] Problem framing grounded in current portfolio section hierarchy and user direction selection (`Option A`).
- [x] Interaction scope bounded with zero forms or excluded UI widgets.
- [x] Handoff compatibility with project modal `Discuss Build` entry preserved.
- [x] Ready for direct implementation cleanly inside the existing theme and motion rules.
