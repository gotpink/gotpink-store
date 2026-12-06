# GOTPINK Store

Initial website scaffold based on the approved GOTPINK V5 design.

## Current status
- `index.html` preserves the V5 visual prototype as the starting point.
- This is not yet a production store: the existing prototype uses browser-local demo state and does not securely process orders or payments.
- Do not accept real payments from this prototype.

## Planned production work
1. Replace local demo state with Supabase tables and Row Level Security.
2. Add server-side order creation and price validation.
3. Add Midtrans QRIS creation and verified webhook handling.
4. Add authenticated owner dashboard and persistent catalog/stock/order management.
5. Verify Roblox game/pass/item images and catalog entries before publishing them.
6. Deploy through Cloudflare Pages and attach the purchased custom domain.

## Deployment
Connect this repository to Cloudflare Pages. For the initial static preview, use the repository root as the build output directory and leave the build command empty. Production checkout must remain disabled until the backend and payment integration are implemented and tested.
