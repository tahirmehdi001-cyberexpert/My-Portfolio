# Tahir Mehdi Portfolio + AI Chatbot

## Files
- `index.html` — portfolio with multilingual Tahir AI chat widget.
- `api/chat.js` — secure Vercel backend that calls Google Gemini.
- `.env.example` — safe API-key placeholder. Copy it to `.env.local` for local use.
- `.gitignore` — prevents local secrets from being committed.

## Add your API key safely

1. Create a Gemini API key in Google AI Studio: https://aistudio.google.com/apikey
2. In Vercel, open your project → **Settings** → **Environment Variables**.
3. Add:
   - Name: `GEMINI_API_KEY`
   - Value: paste your real Gemini API key
4. Save, then redeploy the project.

**Do not paste your real key into `index.html`, `api/chat.js`, or any public GitHub file.**
The `.env.example` file intentionally contains only a placeholder.

## Deploy
1. Upload the contents of this folder to a GitHub repository.
2. Import that repository into Vercel.
3. Keep `index.html` at the project root and `api/chat.js` in the `api` folder.
4. Add `GEMINI_API_KEY` in Vercel Environment Variables and deploy.
5. Open your deployed site and test the chatbot.

The chat widget sends messages to `/api/chat`. GitHub Pages alone cannot run this serverless API function; deploy the project on Vercel (or deploy the backend separately and update the frontend endpoint).

## Local development
- Install Node.js.
- Run `npm install -g vercel`
- Copy `.env.example` to `.env.local` and replace the placeholder with your real key.
- Run `vercel dev`

The chatbot answers in the visitor's language and is instructed to use only the portfolio facts provided in the backend profile prompt. Review that profile when your portfolio changes.
