# Google Analytics 4 (PAESSED)

Stream: `G-GJC1SVHBX7`. No API secret is required. Analytics is **off by default** and never loads in development, preview or sandbox modes.

## Required before activation

1. Google Analytics > Admin > Data streams > PAESSED's Web stream. Confirm the measurement ID matches.
2. Turn **Enhanced measurement off** for this stream, including history-based pageviews, form interactions, outbound clicks and site search. The app deliberately sends its own sanitized pageviews; disabling only `send_page_view` in code doesn't prevent enhanced history events. See [Google's pageview guide](https://developers.google.com/analytics/devguides/collection/ga4/views).
3. Leave Google Signals, user-provided data collection and advertising personalization disabled. Enable email redaction in the web stream as additional protection. Do not add a second GA tag through GTM or Vercel.
4. In the PAESSED Vercel project, add `PAESSED_GA4_ENABLED=true` **only** to the Production environment. Redeploy. Setting this variable is an explicit opt-in to the configured stream after step 2.
5. Visit the production site in a fresh browser: reject cookies and verify there is no request to Google Analytics/Tag Manager. Accept from /privacidad, navigate to two different paths and inspect Google Analytics Realtime or Tag Assistant. Verify one page_view per navigation, no duplicate auto pageviews, no query strings, user IDs or private filenames in the hit parameters. Then reject again and verify tracking stops. Do not use a preview for a production tracking test.

## Events
| Event | When | Parameter |
| --- | --- | --- |
| page_view | Initial consented visit and distinct pathname navigation | Sanitized page location/referrer; fixed title |
| sign_up | Confirmed email registration or first Google sign-in estimated from account creation in the verified OAuth flow | method: email / google |
| login | Successful password login or returning Google sign-in | method: email / google |
| exercise_completed | Accepted original answer saved in Learn, Diagnostic or Playground | study_mode: learning / diagnostic / playground |
| exam_completed | Successful completion saved/delivered in default, imported or demo exams | exam_type: default / imported / demo |

Register `study_mode` and `exam_type` as event-scoped custom dimensions in Admin if you want to filter by them. Optionally mark `sign_up` and `exam_completed` as key events.

The consent choice lasts 180 days. Users can revisit it in /privacidad, also linked from Perfil. Analytics doesn't load before opt-in, and revocation disables collection and clears GA cookies. No names, email addresses, user IDs, answers, scores, exam titles, raw dynamic paths or query strings are intentionally sent. Technical metadata and a pseudonymous GA browser cookie are still processed by Google.

Counts are estimates: unconsented visitors, blockers, browser restrictions, lost redirects and cross-device activity can cause differences from database totals. Google account creation classification uses the verified flow's start time; use Supabase for authoritative account totals. The app does not count corrections or individual exam responses as stand-alone exercises, nor backfill old activity. Query-only navigation is not counted as a new pageview. In-memory deduplication guards retries within one document; this is not an exactly-once cross-device analytics ledger.

Run `npm run test:analytics` and `npm run build` to validate the code. Analytics does not configure Google Search Console or search indexing.
