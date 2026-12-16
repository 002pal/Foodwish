# FoodWise — Static Website Starter

A responsive, multi-page static website built with HTML, Bootstrap 5, custom CSS and vanilla JavaScript.

## Pages
- `index.html` — homepage, search and featured ingredients
- `ingredients.html` — searchable/filterable ingredient library
- `ingredient.html?slug=turmeric` — reusable ingredient detail template
- `about.html` — editorial approach
- `contact.html` — demo contact form (opens an email app)
- `disclaimer.html` — general health disclaimer

## Run locally
1. Extract the ZIP file.
2. Open the `foodwise` folder.
3. Double-click `index.html` to preview it in a browser.

For best local development, use VS Code with the Live Server extension and open `index.html`.

## Edit ingredient content
Edit `data/ingredients.js`. Add another object to `window.FOODWISE_INGREDIENTS` using the same fields as the existing examples. The library and detail page update automatically.

## Important before publishing
- Ingredient health text and nutrition figures are starter examples, not final medical or nutrition advice. Verify every claim and value against current authoritative sources, add citations, and arrange qualified review.
- Replace `hello@yourdomain.com` in `js/main.js` with your real contact email.
- Newsletter and contact form are front-end demos. Connect a form/email provider before launch.
- Add your own logo, favicon, privacy policy, terms, author/reviewer information and source references.
- Bootstrap, Bootstrap Icons and Google Fonts load from CDNs, so an internet connection is required for those assets.
- Images are loaded from Unsplash URLs; replace them with properly licensed images you choose for production.

## LIVE WEBSITE LINK
Site is live at (https://002pal.github.io/Foodwish/)
