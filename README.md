<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/d2e5f801-36d9-4159-8402-054f445d7d25

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Administration

The secure administration area is available at `/abdi4s-x404-panel-2026` after deploying to Vercel and configuring Supabase. Follow the [admin setup guide](./admin/README.md) to create the database tables, configure the administrator account, and add server-only environment variables.
