1. PRD Overview
Product name: BreathPath

PRD version: 2.0 (Lean MVP Rewrite)

Date: November 19, 2026

Product stage: Lean MVP (Single-Flow Validation Build)

One-line product definition: A single-screen route planner that compares 2–3 walking routes between an origin and destination by estimated pollutant exposure and travel time, with one-tap handoff to external maps.

2. Executive Summary
What is being built: A lean, responsive web/mobile route comparison tool focused exclusively on walking routes in a single target launch city.

Who it is for: Health-conscious urban walkers, runners, and pedestrian commuters who walk outdoors regularly in polluted urban conditions.

What problem it solves: Standard map apps optimize for speed/distance and often route pedestrians along high-traffic corridors, while AQI apps only show coarse area readings. Users cannot easily see whether a slightly longer route offers noticeably cleaner air.

What the MVP includes (and nothing more):

Origin & Destination search (with optional current location).

2–3 walking route alternatives scored by estimated relative pollutant exposure + duration + distance.

Interactive map synchronized with route comparison cards.

Visible data freshness timestamp + clear non-medical estimation disclaimer.

One-tap "Open in Maps" external navigation handoff.

Explicitly Cut from MVP: User accounts, saved places, settings/unit toggles, multiple travel modes, LLM/AI chat explanations, push notifications, and social features.

3. Product Thesis & Core Principles
We believe that helping urban walkers and runners to compare walking paths by estimated pollution exposure vs. extra travel minutes through a fast, single-screen route comparison tool will result in users selecting lower-exposure routes when pollution varies across paths and returning on polluted days.

Principles:

One screen, zero bloat: Get from opening the app to selecting a route in under 15 seconds.

Honesty over precision: Always display data freshness and label scores as estimates, never medical safety guarantees.

Graceful degradation: If air quality data is stale or unavailable, still show walking routes and travel times clearly.

4. Target User & Jobs to Be Done
Primary User: Urban walkers, runners, and pedestrian commuters in pollution-affected cities who travel outdoors multiple times per week and have some flexibility (e.g., willing to add 3–7 minutes for a cleaner walk).

Primary Job: When I am about to walk or run between two points on a hazy or polluted day, I want to see how alternative paths compare on estimated air exposure and travel time, so I can pick a cleaner route that still fits my schedule.

5. MVP Scope & Prioritisation
Feature	User Problem Solved	Priority	Status
Origin & Destination Input (Current location + autocomplete)	Need to specify start and end points quickly	Must Have	In MVP
Walking Route Comparison (2–3 routes) with Exposure Tier/Delta, Duration & Distance	Need to weigh cleaner air against extra walking minutes	Must Have	In MVP
Synchronized Interactive Map	Need to see where each route goes	Must Have	In MVP
Data Freshness & Estimation Disclaimer	Need to know how recent readings are and avoid false medical reliance	Must Have	In MVP
One-Tap External Map Handoff ("Open in Maps")	Need turn-by-turn guidance without rebuilding navigation	Should Have	In MVP
Saved Places, Settings, Multi-Mode, AI Explanations, Accounts	Convenience & personalization	Not Now	Cut from MVP
6. User Stories & Testable Acceptance Criteria
US-001 (Route Search): As an urban walker, I want to enter an origin and destination so I can see up to 3 walking routes compared by estimated exposure and travel time.

Given valid origin and destination inputs, when submitted, then the system displays 1–3 walking routes with duration (min), distance (km), exposure label/comparison, and data timestamp.

Given missing or invalid locations, when submitted, then the system blocks the request and shows a clear inline message.

Given location permission is denied, when using the app, then manual origin search remains fully functional.

US-002 (Map & Card Sync): As a walker, I want tapping a route card or map path to highlight that route so I can inspect its path and trade-offs.

Given routes are loaded, when the user selects any route card, then that polyline is visually emphasized on the map and its summary updates without reloading the page.

US-003 (Transparency & Degraded Data): As a user, I want to see when air data was last updated and if data is missing so I am never misled by stale or fake numbers.

Given air quality data is unavailable or timed out while routing succeeds, when results render, then routes still display duration and distance with exposure marked "Unavailable" (never fabricated).

Given air data exceeds the freshness threshold (e.g., older than 60 minutes), when rendered, then a visible "Delayed data" badge appears alongside the timestamp.

US-004 (Navigation Handoff): As a user, I want to open my chosen route in an external map app so I can follow turn-by-turn directions.

Given a route is selected, when the user taps "Open in Maps", then the system opens an external map URL with origin/destination/waypoints or displays a fallback copyable route summary if the external app cannot launch.

7. Functional & Technical Specification (Build-Ready)
7.1 Single-Screen Layout
Top Bar: Origin input (with "Use current location" button), Destination input, Swap button, and brief 1-line disclaimer ("Exposure values are environmental estimates, not medical advice").

Map Canvas: Displays candidate walking polylines; active route highlighted with high contrast + distinct stroke style (not color alone).

Bottom Sheet / Side Panel:

Data freshness pill (e.g., "Air data updated 18m ago").

2–3 Route Cards sorted by lowest estimated exposure (with fastest route clearly badged, e.g., "Cleanest • est. -28% exposure • +4 min" vs. "Fastest • baseline exposure").

Primary CTA on active card: "Open in Maps".

7.2 Backend & Data Pipeline (Minimalist)
Architecture: Single typed web app (React + TypeScript) + thin backend API proxy (POST /api/routes/compare, GET /api/places/autocomplete) to keep API keys server-side and cache responses.

Exposure Scoring Logic (v1 Deterministic):

Fetch 2–3 walking routes (polylines, durations, distances) from Routing API.

Sample points along each polyline (e.g., every 200–300m) and query cached spatial air-quality/traffic-proxy grid (AirConditionSnapshot).

Compute cumulative exposure proxy: 
Exposure
=
∑
(
Segment Pollutant Concentration
×
Segment Duration
)
Exposure=∑(Segment Pollutant Concentration×Segment Duration).

Express each route's exposure relative to the fastest route (e.g., % lower/higher estimated exposure) plus a simple tier (Low, Moderate, Elevated, or Unavailable).

Caching & Rate Limits: Cache air-quality spatial cells for 15–30 minutes and identical route queries for 10 minutes to protect free/starter API quotas; apply per-IP rate limiting.

8. Key Edge Cases & Failure States
No walking route found: Display "No walking route found between these points. Try closer locations."

Identical exposure across all routes: Be honest—display "Similar estimated air exposure across routes" and recommend the fastest path.

Upstream AQ API timeout/error: Return routes within 3 seconds with exposure_tier: "unavailable" and a non-blocking banner ("Live air data temporarily unavailable—showing standard walking times").

Duplicate/rapid searches: Cancel in-flight requests (AbortController) whenever inputs change.

Accessibility (WCAG 2.1 AA): Full keyboard navigation for autocomplete and route cards, ARIA live announcements for search results/errors, non-color indicators, and 44×44px minimum touch targets.

9. Success Metrics & Validation Gates
Before building any v1.1 features (Saved Places, Accounts, Alerts, AI explanations), validate these four gates in Beta:

Data Differentiation Gate: At least 40% of tested urban routes show a meaningful (
≥
15
%
≥15%) estimated exposure spread between candidate paths.

Activation Gate: 
≥
60
%
≥60% of users who complete a route search click a route card or "Open in Maps".

Clean-Route Choice Gate: When a cleaner route exists within +5 minutes of the fastest route, 
≥
35
%
≥35% of users select the cleaner option.

Reliability Gate: Route comparison p95 latency stays under 3.5 seconds with 
<
2
%
<2% unhandled error rate.

10. AI Coding Agent Build Handoff
Build: Single-screen responsive TypeScript app with POST /api/routes/compare and GET /api/places/autocomplete.

Entities: RouteQuery, RouteOption, AirConditionSnapshot (no user database tables required for MVP).

Guardrails: Never expose API keys in frontend code; never fabricate exposure scores when upstream air data fails; always render timestamp and non-medical disclaimer; keep scope strictly limited to walking route comparison and external map handoff.