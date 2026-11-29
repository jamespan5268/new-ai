# Taiwan Stock Research Dashboard

A Next.js dashboard for Taiwan listed equities. It retrieves TWSE-listed stock symbols, Yahoo Finance chart data, attempts monthly revenue data from TWSE open data, displays technical indicators and peer candidates, and collects Google News RSS headlines.


## Run locally

1. Install Node.js 20+ (LTS) and Git.
2. In this folder run `npm install`.
3. Run `npm run dev`.
4. Open http://localhost:3000


## Deploy to GitHub and Vercel

1. Create a new GitHub repository.
2. Upload/push the project files (do not upload `node_modules` or `.env`).
3. In Vercel choose **Add New → Project**, import the repository, keep the Next.js preset, and Deploy.


## Data sources & caveats
- Stock list: TWSE OpenAPI endpoint. A small curated fallback list is used if the API is temporarily unavailable.
- Historical price: Yahoo Finance chart endpoint, with a six-month period.
- Monthly revenue: attempts TWSE open data endpoint. Availability and response schema may change; the UI shows a source error when it cannot retrieve/recognize data.
- News: Google News RSS query, Taiwan stock/company name.
- EPS and gross margin: source endpoint attempts a public MOPS/TWSE data feed but financial statements can be unavailable or not normalized. **Always verify numbers in official filings**; the app avoids fabricating missing values.
- Peer comparison: same-sector peers are approximated by a simple industry mapping; industry labels are heuristic, not an official classification.

No API key is required for the included endpoints. Public data APIs may rate-limit or change schemas. Error messages are displayed with retry.

## Included dashboard modules
- Stock selector with company-name/ticker filtering
- Six-month Yahoo daily close prices and 20-day Bollinger bands (20-day SMA ± 2 standard deviations)
- EPS and gross-margin slots with an explicit “not yet sourced” warning (not fake values)
- Revenue section with a cautious TWSE OpenAPI attempt and empty-state/source notice
- Peer watchlist using a small built-in sector mapping; clearly marked as heuristic
- Google News RSS search
- HTML export; PDF export via browser print dialog (`Print → Save as PDF`)
- Error cards and retry controls


## Important next step before production
The public TWSE/MOPS endpoints occasionally change fields and access behavior. Before using this for trading or production research, test the revenue feed and integrate a verified MOPS quarterly-report endpoint for EPS and gross margin. The UI intentionally shows a disclaimer instead of inventing missing values.
