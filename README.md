# Travel by Soubhratra

Run Start.cmd on Windows with Node 24 installed, or run node server.mjs and visit http://127.0.0.1:8787. Keep the terminal open. The local database stays on this PC.

## Publish

Create an empty public repository named soubhratra-travel on GitHub. From this folder, if using the ZIP, first run git init, git add . and git commit -m "Initial site". Then run git branch -M main, git remote add origin https://github.com/YOUR_USERNAME/soubhratra-travel.git and git push -u origin main.

Cloudflare Workers serves the website and D1 stores approved and pending submissions. From this directory run each command separately.

    npm install --no-save wrangler
    npx wrangler login
    npx wrangler d1 create soubhratra-travel

Replace REPLACE_WITH_D1_ID in wrangler.toml with the returned database ID.

    npx wrangler d1 execute soubhratra-travel --remote --file=schema.sql
    npx wrangler deploy

Choose a workers.dev subdomain if prompted. Use the printed URL. Free tier limits apply. Local posts are separate from the hosted database.

## Moderate

Run from the project folder. Replace local with remote for Cloudflare and replace 1 with the post ID.

    node review.mjs local list
    node review.mjs local view 1
    node review.mjs local approve 1
    node review.mjs local delete 1

View saves the submitted photo under review/ and prints the itinerary. Inspect before approval. Delete removes the database entry. Remove local review copies separately. Browser uploads are resized and re-encoded. The API checks JPEG markers only. Treat files as untrusted. Five submissions per IP per UTC day and 100 pending posts total. Before broad promotion add bot protection, robust image validation and a public takedown contact. Daily IP hashes are stored with submissions.

## Donations

Set DONATE_URL to your HTTPS payment page in Cloudflare Worker settings and redeploy. Locally set the same environment variable before starting Node. Until configured the button displays a coming-soon message.

## Starter photography

Unsplash images from https://images.unsplash.com/photo- followed by the IDs below. See https://unsplash.com/license. Starter images illustrate destinations and are not verified geotags. Sample plans and prices are editorial examples.

    0 1477587458883-47145ed94245
    1 1564507592333-c60657eea523
    2 1512343879784-a960bf40e7f2
    3 1602216056096-3b40cc0c9944
    4 1587474260584-136574528ed5
    7 1599661046289-e31897846e41
    8 1626621341517-bbf3d9990a23
