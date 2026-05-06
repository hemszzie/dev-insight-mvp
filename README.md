# dev-insight-mvp
# Developer Insight Dashboard

An MVP that helps developers move from raw productivity metrics to interpretation and action.

## What it does
Shows 5 key metrics (Cycle Time, Lead Time, Bug Rate, Deployments, PR Throughput),
interprets the story behind them, and suggests specific next steps.

## How to run locally

### Backend
cd backend
npm install
node server.js
# runs on http://localhost:5000

### Frontend
npm install
npm start
# runs on http://localhost:3000

## Tech stack
- React.js (frontend)
- Express.js (backend)
- Mock data modelled on DORA/workbook source tables

## AI use
Used AI to scaffold the Express server, generate initial insight copy,
and debug a CORS issue. All metric logic, thresholds, and design decisions are my own.
