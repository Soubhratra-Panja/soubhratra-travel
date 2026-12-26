# Travel by Soubhratra

[**Explore the live travel guide →**](https://soubhratra-travel.pages.dev/)

[![Explore the live travel guide](interface.jpg)](https://soubhratra-travel.pages.dev/)

Run Start.cmd on Windows with Node 24 installed, or run node server.mjs and visit http://127.0.0.1:8787. Keep the terminal open. The local database stays on this PC.

Open a trip to estimate how many full days a group can afford. The calculator carries your headcount and budget between destinations while the page is open. It shows the leftover amount and how much more the group needs for another day. Travel to and from the destination is excluded.

Run `node --test travel.test.mjs` with Node 24 to check the calculator, local assets and gallery API. The tests use an in-memory database and a sample photograph.

## Live website

https://soubhratra-travel.pages.dev/

Cloudflare Pages direct upload with D1 database soubhratra-travel bound as DB in Production. GitHub Pages redirects to Cloudflare. GitHub commits do not automatically update the Cloudflare deployment.

To update, copy the contents of public into a fresh directory and add worker.mjs as _worker.js alongside index.html. Zip those files at the archive root. Use Create deployment in the Cloudflare Pages project and upload the ZIP to Production. The Worker creates the posts table if needed.

## Review from the dashboard

Open Cloudflare D1, soubhratra-travel, Explore Data, posts. Pending rows have live = 0. Check the photo and trip details before changing live to 1. The first test marked Upload check only should stay private. The command-line option below saves the JPEG for visual inspection. For remote use, install Wrangler with npm install --no-save wrangler and run npx wrangler login.
## Moderate

Run from the project folder. Replace local with remote for Cloudflare and replace 1 with the post ID.

    node review.mjs local list
    node review.mjs local view 1
    node review.mjs local approve 1
    node review.mjs local delete 1

View saves the submitted photo under review/ and prints the itinerary. Inspect before approval. Delete removes the database entry. Remove local review copies separately. Browser uploads are resized and re-encoded. The API checks JPEG markers only. Treat files as untrusted. Five submissions per IP per UTC day and 100 pending posts total. Before broad promotion add bot protection, robust image validation and a public takedown contact. Daily IP hashes are stored with submissions.

## Donations

Set DONATE_URL to your HTTPS payment page in Cloudflare Pages production variables and redeploy. Locally set the same environment variable before starting Node. Until configured the button displays a coming-soon message.

## Starter photography

Unsplash images from https://images.unsplash.com/photo- followed by the IDs below. See https://unsplash.com/license. Starter images illustrate destinations and are not verified geotags. Sample plans and prices are editorial examples.

    0 1477587458883-47145ed94245
    1 1564507592333-c60657eea523
    2 1512343879784-a960bf40e7f2
    3 1602216056096-3b40cc0c9944
    4 1587474260584-136574528ed5
    7 1599661046289-e31897846e41
    8 1626621341517-bbf3d9990a23

