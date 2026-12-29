# Wraeclast Flips — PoE 2 Currency Scanner

A Next.js app that reads **Grinding Gear Games' official public Currency Exchange history API** and highlights currency pairs with wide reported low/high ratios.

## Important data limitation

GGG's public endpoint returns **historical hourly aggregates**, not live order-book quotes. The API begins at the first available hour and returns a `next_change_id` cursor for pagination. Use **LOAD NEXT HOUR** to advance through the history. This app does not claim that a displayed spread is currently executable or profitable.

The scanner calculates a simple spread indicator from the summed `lowest_ratio` and `highest_ratio` values returned for a market. Treat it as a research signal, not an arbitrage guarantee.

## Run locally

- Install Node.js 18.17+.
- Run `npm install`
- Run `npm run dev`
- Open `http://localhost:3000`

No GGG OAuth credentials are needed for the public Currency Exchange history endpoint.

## Deploy to Vercel

1. Create a GitHub repository and upload the contents of this folder.
2. Sign in to Vercel and choose **Add New → Project**.
3. Import the GitHub repository.
4. Keep the detected framework as **Next.js** and the default build command (`npm run build`).
5. Click **Deploy**. No environment variables are required.
6. After deployment, open the generated `*.vercel.app` URL.

You can also use Vercel's CLI: `npm i -g vercel`, then run `vercel` in this directory and follow the prompts; run `vercel --prod` for production.

## Data source and attribution

- Official GGG developer documentation: https://www.pathofexile.com/developer/docs/reference#currencyexchange
- Official public endpoint: `https://web.poecdn.com/api/currency-exchange/poe2`

This is an independent fan project and is not affiliated with or endorsed by Grinding Gear Games.
