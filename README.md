# Personal Training Assistant

Static React app for recalculating a 19-week marathon training plan directly in the browser.

## Run locally

1. Install dependencies: `npm install`
2. Start the app: `npm run dev`
3. Open the Vite URL shown in your terminal.

## Deploy to GitHub Pages

1. Push this repository to GitHub.
2. Keep `base` in `vite.config.js` set to your repo path:
   - `base: '/personal-training-assistant/'`
3. Deploy from your local machine:
   - `npm run deploy`
4. In GitHub, open repository Settings > Pages and set source to `gh-pages` branch.

Your site URL will be:
- `https://<your-username>.github.io/personal-training-assistant/`

## Settings

- `targetMinutes` - target marathon finish time in minutes.
- `daysPerWeek` - number of run days per week.
- `baseVolume` - starting weekly volume in kilometres.