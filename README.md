# Best Version of Me

A personal daily consistency tracker with optional scheduled web-push reminders.

## Reminder schedule

The GitHub Actions workflow is configured for these India Standard Time (IST) reminders:

- 7:00 AM — morning motivation
- 1:30 PM — afternoon check-in
- 6:30 PM — evening progress check
- 9:30 PM — plan tomorrow

GitHub Actions scheduled jobs are best-effort and may start late. They are not guaranteed to arrive at the exact minute. Notifications also require the phone to have internet access and browser notification permission enabled.

## One-time push setup

### 1. Generate a VAPID key pair

Use a trusted local terminal or a private GitHub Codespace. Do not use a public online key generator and do not paste the private key into chat, source code, or a commit.

Run:

```bash
npx --yes web-push generate-vapid-keys
```

Keep both values safe. The public key is used by the website; the private key must remain secret.

### 2. Configure the public key

Edit `push-config.js` and replace `REPLACE_WITH_VAPID_PUBLIC_KEY` with the generated public key. Commit that change to the default branch.

### 3. Add GitHub repository variables and secrets

Open **Settings → Secrets and variables → Actions** in this repository.

Add this repository variable:

- `VAPID_PUBLIC_KEY` — generated public key

Add these repository secrets:

- `VAPID_PRIVATE_KEY` — generated private key
- `PUSH_SUBSCRIPTION_JSON` — the JSON subscription copied from the tracker after enabling notifications on your phone

Never put the private key or subscription JSON in a public file or commit.

### 4. Subscribe your phone

After the website is deployed, open the tracker in Chrome on the phone, install it to the home screen if desired, and press **Enable phone reminders**. Allow notifications. Use **Copy setup data** to copy the subscription JSON, then paste it directly into the `PUSH_SUBSCRIPTION_JSON` repository secret field.

A subscription is device/browser-specific. If you change phones, clear site data, or revoke the subscription, create a new subscription and update the secret.

### 5. Enable the scheduled workflow

The workflow is `.github/workflows/daily-reminders.yml`. Scheduled workflows run from the repository's default branch. Once this branch's changes are merged into the default branch and the three GitHub settings above are configured, the schedule can run. You can also use **Actions → Daily phone reminders → Run workflow** for a manual test.

## How it works

- `index.html` contains the tracker and reminder controls.
- `push-client.js` asks for permission and creates the browser push subscription.
- `push-config.js` contains only the public VAPID key.
- `sw.js` receives push events and displays notifications.
- `send-reminder.cjs` sends a push message using the saved subscription and VAPID credentials.
- `.github/workflows/daily-reminders.yml` runs the sender on the four daily schedules.

The habit checklist continues to save progress locally on the device, as before.
