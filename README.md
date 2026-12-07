# SDA CHURCH HYMNAL SONG

Black & Gold cross-platform starter app for Android and iPhone, built with Expo React Native and Supabase.

## Included
- Public hymn library: no user login
- Search hymn titles and lyrics
- Read and select/copy lyrics
- Favorites held locally on the device in this starter (not synced between devices yet)
- Admin-only login screen
- Admin can add and delete hymns
- Database row-level security (RLS) protects writes on the server

## Important security notes
- The admin email provided for setup is `peter.piquero@icloud.com`.
- Do not put an admin password, Supabase service-role key, or any secret in the app source or `.env` file.
- Create the admin user in Supabase Auth using the email above and a new private password. Do not reuse a password shared in chat.
- Then assign `app_metadata.role = admin` to that user using a trusted server-side Supabase Admin API / dashboard-supported user metadata workflow. Never let the mobile app set its own admin role.
- Enable email confirmation or another suitable account verification method.
- The SQL policies rely on the signed JWT `app_metadata.role` claim.

## Setup
1. Install Node.js 20+.
2. Create a Supabase project.
3. In Supabase SQL Editor, run `supabase/schema.sql`.
4. In the project root, copy `.env.example` to `.env` and fill in the Supabase Project URL and anon/public key.
5. Install dependencies: `npm install`.
6. Start Expo: `npx expo start`.
7. Scan the QR code with Expo Go to test on a phone.

## Build installable apps
For production Android APK/AAB and iOS builds, configure an Expo EAS account and run:
- `npx eas-cli build:configure`
- `npx eas-cli build --platform android`
- `npx eas-cli build --platform ios`

An iOS App Store/TestFlight build generally requires an Apple Developer account. Android APK distribution can be tested outside the Play Store; Play Store release requires a developer account and store compliance.

## Current starter limitations
- This is the source project, not a compiled APK or IPA.
- Admin editing of existing hymn entries and synced favorites are not yet implemented.
- Add a real admin role to the Supabase Auth user before admin writes will work.
- No hymnal lyrics are bundled. Add only lyrics you have permission to use or that are public domain / otherwise authorized.
