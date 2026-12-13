(function () {
  const enableButton = document.getElementById("enable-reminders");
  const copyButton = document.getElementById("copy-subscription");
  const status = document.getElementById("push-status");
  const output = document.getElementById("subscription-output");
  const nextStep = document.getElementById("push-next-step");
  let subscriptionJson = "";

  function setStatus(message) { status.textContent = message; }
  function urlBase64ToUint8Array(value) {
    const padding = "=".repeat((4 - value.length % 4) % 4);
    const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
    return Uint8Array.from(atob(base64), c => c.charCodeAt(0));
  }

  enableButton.addEventListener("click", async () => {
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        setStatus("This browser does not support web push notifications. Try Chrome on your phone.");
        return;
      }
      const publicKey = window.PUSH_VAPID_PUBLIC_KEY;
      if (!publicKey || publicKey.startsWith("REPLACE_")) {
        setStatus("The app still needs its public VAPID key configured. Follow the setup instructions in the repository README.");
        return;
      }
      enableButton.disabled = true;
      setStatus("Requesting notification permission…");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus("Permission was not granted. Allow notifications for this site in your browser settings.");
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey)
        });
      }
      subscriptionJson = JSON.stringify(subscription);
      output.value = subscriptionJson;
      output.hidden = false;
      nextStep.hidden = false;
      copyButton.disabled = false;
      setStatus("Phone notifications are enabled on this device. One final GitHub setup step is needed to schedule the reminders.");
    } catch (error) {
      setStatus("Could not enable reminders: " + (error && error.message ? error.message : "unknown error"));
    } finally {
      enableButton.disabled = false;
    }
  });

  copyButton.addEventListener("click", async () => {
    if (!subscriptionJson) return;
    try {
      await navigator.clipboard.writeText(subscriptionJson);
      setStatus("Setup data copied. Add it to the GitHub Actions secret PUSH_SUBSCRIPTION_JSON.");
    } catch (_) {
      output.focus();
      output.select();
      setStatus("Select and copy the text shown above, then add it as the GitHub Actions secret PUSH_SUBSCRIPTION_JSON.");
    }
  });
})();