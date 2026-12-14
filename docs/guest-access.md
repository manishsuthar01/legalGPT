# Guest access and Google sign-in

## Rollout

1. Start with the existing LegalGPT Supabase project. Apply [20261214_guest_access.sql](../supabase/migrations/20261214_guest_access.sql) after the contracts and reports migration, using the Supabase SQL Editor or your migration runner. This migration assumes your existing vector and chat infrastructure. It makes the `contracts` bucket private, caps each upload at 25 MiB or the existing lower limit, and restricts writes and access to chat and vector data to the backend. Check any separate clients that use these tables directly before applying it.
2. In the hosting environment and `.env.local`, set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and the server-only `SUPABASE_SECRET_KEY`. The current backend accepts the old `NEXT_PUBLIC_SUPABASE_SECRET_KEY` setting for migration. Replace it with the server-only name and remove the old setting. Rotate any secret previously exposed to browsers. Keep the Google client secret in Supabase.
3. In Supabase Authentication, enable [anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous) and [manual identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking). Keep email sign-in enabled.
4. Create a Web application OAuth client in Google Cloud. Add the app origins and use the exact **Authorized redirect URI** shown in Supabase’s [Google provider settings](https://supabase.com/docs/guides/auth/social-sign-in/auth-google), usually `https://<project-ref>.supabase.co/auth/v1/callback`. Enable Google in Supabase and paste the client ID and secret there. If the consent screen is in testing mode, add your test accounts.
5. In Supabase Authentication → URL Configuration, set the Site URL to your production origin and [allow the app callbacks](https://supabase.com/docs/guides/auth/redirect-urls) below. Replace the example host with each deployed origin. The query variants allow the workspace return path and PKCE flow identifier.

   ```text
   https://your-domain.example/auth/callback
   https://your-domain.example/auth/callback?**
   http://localhost:3000/auth/callback
   http://localhost:3000/auth/callback?**
   ```

6. Rebuild and deploy. If anonymous sign-in fails, the workspace offers retry, email and Google. The app never creates guest accounts from homepage prefetches or unauthenticated API requests.

## How guest access works

- Guests get one successful analysis and five chat requests per anonymous user ID. The database reserves the analysis before the graph starts. Handled analysis failures release the reservation. Deleting a document does not restore it. Questions count when accepted, even if the model later fails.
- **Continue with Google** links a previously unlinked Google identity to the guest user ID. The existing contract and report remain in that workspace. Switching to an existing account or using email opens a separate workspace. There is no automatic merge.
- Closing a tab preserves the browser session. Clearing cookies can permanently remove guest access. Files remain in Supabase until deleted. Plan cleanup for abandoned guest accounts, including the storage objects, chat, vectors and contract records.
- These limits apply per guest ID. A new browser profile can obtain a new ID. Review Supabase signup rate limits and provider spending limits before broad rollout. If enabling CAPTCHA, wire its token into the auth forms and anonymous signup first.

## Smoke test after deployment

1. Open `/app` in a fresh browser profile. Upload a small, non-sensitive text PDF. Refresh the report and verify it is still listed.
2. Check that a second analysis is blocked and that question six prompts an upgrade. In a second profile, confirm the first report cannot be opened or chatted with.
3. Select **Continue with Google** on the report with an unused Google identity. Verify that the same report opens after consent, another upload is available, and signing in on a second device shows the saved report.
4. Test canceling Google consent, returning to the guest workspace, signing into an existing Google account, and the existing email flow. Confirm that a signed-out request to `/api/contracts` returns HTTP 401.
