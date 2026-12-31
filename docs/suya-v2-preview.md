# Storefront preview and release

Use the existing `Vicdugu/HOME_OF_SUYA` repository and Vercel project. Keep `main` as production and use `suya_v2` for review. The build in `vercel.json` generates Prisma Client and runs Next.js. No new environment variable names, migrations, imports, or reseeding are required.

## Configure an isolated preview

1. In Vercel, open the existing project’s Settings → Environment Variables. Check [Preview scope and branch overrides](https://vercel.com/docs/environment-variables) for `suya_v2`.
2. Use a separate test database with the same schema, menu and settings for `DATABASE_URL`. Avoid copying real customers or stored SumUp OAuth tokens. An active stored token takes precedence over the API key.
3. Set the Preview value of `NEXT_PUBLIC_APP_URL` to the stable HTTPS branch URL without a trailing slash. Set `NEXTAUTH_URL` consistently if used. Retain the current production values.
4. Use SumUp test credentials and separate mail, WhatsApp and storage settings for preview. Verify the existing webhook configuration. SumUp needs to POST to `/api/payments/webhook/sumup`. [Deployment Protection](https://vercel.com/docs/deployment-protection) may block this callback. Keep admin and customer data protected while arranging a reachable staging endpoint.
5. Redeploy the preview after changes. Use [Vercel’s branch preview workflow](https://vercel.com/docs/deployments/environments) for review.

## Checks before merging

- Check meal photos, stock, allergens, single choices and independently adjustable drinks against admin. Change a price and confirm a stale basket cannot submit the old price.
- Verify pickup, Cardiff delivery, UK postage, minimums, blocked dates and sold-out slots. Check the existing capacity rules in `src/lib/booking-availability.ts` before adding new slot IDs. Only the original two IDs have defined capacities.
- Check a valid and an expired promotion. Complete one test order through SumUp. Confirm the redirect to `/confirmation/<reference>`, the webhook response, a single paid booking in admin, and notifications to test recipients. The [SumUp webhook guide](https://developer.sumup.com/online-payments/webhooks/) describes this callback. If the webhook returns 401, check the existing signature configuration with the provider.
- Check the tracking link and submit a reschedule or cancellation request. Confirm it appears on the test booking in admin. Submit an enquiry through `/contact` and verify the details under catering enquiries.
- Check admin login and the maintenance switch with test credentials. After approval, merge into `main` and confirm the production deployment.

## Local checks

Run `node --import tsx --test scripts/storefront.test.ts` and `npm run build`. The automated tests use simulated database and SumUp responses. They do not initiate payments.
