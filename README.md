# NATPAC Mobility Intelligence — Local Demo

## Run it
1. Open a terminal in this folder.
2. Run: `python3 -m http.server 8000`
3. Open `http://localhost:8000/` in your browser.

## Product structure
The first screen is role-based login. Government/Admin and Citizen/User then see different workflows.

### Government/Admin categories
1. **Network Problems** — traffic, congestion, live mobility and OD demand.
2. **Transport Service Decisions** — public transport expansion, mode share, trip purpose and travel flows.
3. **Infrastructure Investment Decisions** — corridor prioritisation, budget/scheme evaluation and what-if scenarios.
4. **Project Impact & Accountability** — decision questions, evidence used, expected outputs and post-project KPI planning.
5. **Evidence & Governance** — methodology, observed-vs-estimated evidence, data quality, privacy and consent.

The admin dashboard intentionally removes low-value presentation items such as browser-specific contributor activity from the main government decision view. Citizen contribution remains part of the user experience and is still available through the user account.

## What's real vs demo
- REAL: Live Trip Tracking (GPS via your browser), Trip Review/validation, My Trips, login/roles, contribution points — stored in browser localStorage for this local demo.
- DEMO/SYNTHETIC: OD Matrix, Modal Split, Corridors, Budget & Scheme Evaluation, Admin dashboard planning figures — clearly marked as synthetic Kerala data.

## Important
This is a decision-support prototype. Its outputs should support, not replace, official surveys, engineering studies, feasibility studies, environmental assessments, financial appraisal and statutory approvals.
