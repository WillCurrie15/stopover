# Product

## Register

product

## Users

Primarily **event-anchored travellers** planning around a fixed date (World Cup matches, festivals, concerts) who need to build the entire surrounding trip — not just book one flight. Secondary: multi-city backpackers optimising value across many stops. Tertiary: practical business travellers hitting multiple cities.

Common thread: they already know their stops and events; Stopover fills in everything between them. Context is planning mode, not browsing mode — they sit down with a destination list and a rough budget and want a complete, bookable itinerary without assembling it from six different tabs.

## Product Purpose

Stopover plans the whole trip, not just the flights. Given a list of stops with dates and attached events, it fills in every leg (flight / rail / bus), stay, and local transfer, detects dead time in transit stops and suggests what to do with it, and lets the user tune the result with a priority slider or a total budget ceiling.

The goal is an itinerary the user can actually book — not a price-comparison grid they still have to navigate themselves.

## Brand Personality

Sharp, confident, traveller-native. Three words: **Precise. Knowing. Unhurried.**

Emotional register: the feeling of handing a complex trip to someone who has done it before and trusts their own judgment — not a chatbot hedging every answer. Data surfaces cleanly; the interface stays out of the way.

Reference: Linear / Vercel — dark, typographically confident tools that feel built by people who care. That same "built for serious users" register, applied to travel.

## Anti-references

- **AI prototype aesthetic** — cream/beige backgrounds, over-rounded cards, safe warm neutrals that read as every 2026 AI tool. Stopover's existing dark-brown/amber palette is already a deliberate counterpoint; preserve and extend it.
- **OTA clutter (Booking.com, Expedia)** — commercial density, competing CTAs, banner-ad energy.
- **Travel lifestyle vagueness** — sunset photography, soft pastels, aspirational-but-vague copy that says nothing about the actual job.
- **Enterprise dashboard grey** — neutral utility with no personality, no sense that the tool understands what travel actually feels like.

## Design Principles

1. **Earned confidence** — present recommendations as if researched, not hedged. Labels, copy, and layout read like a knowledgeable friend, not a neutral aggregator. "We'll fly you BUS on the overnight coach" not "Option A: FlixBus."
2. **Data without noise** — every number, code, and label on screen earns its place. Airport codes, prices, and durations are the UI; decoration that doesn't carry information gets cut.
3. **Flow over disclosure** — the three-step wizard (stops → priority → itinerary) is the product's core promise. One clear path through a complex decision. Resist interrupting that flow with screens or modals that don't advance it.
4. **Traveller-calibrated language** — use the vocabulary a frequent traveller uses: airport codes, leg, layover, matchday transfer, nights. Not "journey segment." Not "step 1 of 3."
5. **Override without undoing** — any single choice can be swapped without re-doing the whole plan. The itinerary is a confident proposal, not a form to fill out.

## Accessibility & Inclusion

WCAG AA minimum. The dark background requires careful contrast checking on muted text — amber-on-dark and cream-on-dark both need verification at their actual sizes. The priority slider requires a keyboard alternative. Any transitions added must respect `prefers-reduced-motion`.
