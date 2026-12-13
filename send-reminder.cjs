const webpush = require("web-push");

const subscriptionText = process.env.PUSH_SUBSCRIPTION_JSON;
const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
if (!subscriptionText || !publicKey || !privateKey) {
  throw new Error("Missing PUSH_SUBSCRIPTION_JSON, VAPID_PUBLIC_KEY, or VAPID_PRIVATE_KEY.");
}

const slot = process.env.REMINDER_SLOT || "daily";
const messages = {
  morning: ["Good morning ☀️", "Start small. Make today count."],
  afternoon: ["Quick check-in 🌿", "Pause for a moment. How is your day going?"],
  evening: ["Evening reset ✨", "Take a moment to review your progress."],
  night: ["Wrap up your day 🌙", "Plan one small win for tomorrow."]
};
const [title, body] = messages[slot] || ["Best Version of Me", "A small step today is still progress."];

webpush.setVapidDetails("mailto:notifications@example.com", publicKey, privateKey);
webpush.sendNotification(
  JSON.parse(subscriptionText),
  JSON.stringify({ title, body, url: "https://varun-singh01.github.io/best-version-of-me/" }),
  { TTL: 60 * 60 }
).then(() => {
  console.log("Reminder sent:", slot);
}).catch(error => {
  console.error("Push delivery failed:", error.statusCode || "", error.message);
  process.exitCode = 1;
});
