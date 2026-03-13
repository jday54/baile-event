# Merch product images

Add product images here and reference them in `merch.json`.

Example: `merch/tshirt.svg` → `"image": "merch/tshirt.svg"` in merch.json

---

## Stripe Payment Links

Products use Stripe Payment Links for checkout. To connect your products:

1. Go to **Stripe Dashboard → Product catalog → Payment Links → Create link**
2. For each product in `merch.json`:
   - **Product name**: Match the name (e.g. "BAILE T-Shirt")
   - **Price**: Set in JPY (3500, 500, 800, 2000)
   - **Allow customers to change quantity**: Enable
   - **After payment**: Success URL = your site URL + `#merch` (e.g. `https://yoursite.com/#merch`)
   - **Cancel URL**: Same as success URL
3. Copy each Payment Link URL (e.g. `https://buy.stripe.com/xxxxx`)
4. Paste each URL into the corresponding product's `link` field in `merch.json` (replace `https://buy.stripe.com/REPLACE_ME`)
