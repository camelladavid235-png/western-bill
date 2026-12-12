
import { supabase } from "./supabase";

const VAPID_PUBLIC_KEY =
  "BCIWooniNDgOf2BfhepMEkXjXiQ5BS6Cif-SELc5Cdg54zwmJn7cgCbXZ7Wn4xRNwkHvN2G28xRKg5zu3yfaPWo";

function decodeKey(value: string): ArrayBuffer {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const raw = atob(base64);
  const bytes = Uint8Array.from(
    raw,
    char => char.charCodeAt(0)
  );

  const buffer = new ArrayBuffer(bytes.length);
  new Uint8Array(buffer).set(bytes);

  return buffer;
}

export function setupPushNotifications(userId: string) {
  let started = false;

  async function enablePush() {
    if (started) return;
    started = true;

    window.removeEventListener("pointerdown", enablePush);
    window.removeEventListener("click", enablePush);
    window.removeEventListener("keydown", enablePush);

    try {
      if (
        !("Notification" in window) ||
        !("serviceWorker" in navigator) ||
        !("PushManager" in window)
      ) {
        return;
      }

      const permission =
        Notification.permission === "default"
          ? await Notification.requestPermission()
          : Notification.permission;

      if (permission !== "granted") return;

      const registration = await navigator.serviceWorker.ready;

      let subscription =
        await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeKey(VAPID_PUBLIC_KEY)
        });
      }

      const details = subscription.toJSON();

      if (
        !details.endpoint ||
        !details.keys?.p256dh ||
        !details.keys?.auth
      ) {
        throw new Error("Invalid push subscription.");
      }

      const { error } = await supabase
        .from("push_subscriptions")
        .insert({
          user_id: userId,
          endpoint: details.endpoint,
          p256dh: details.keys.p256dh,
          auth: details.keys.auth
        });

      if (error && error.code !== "23505") {
        throw error;
      }

      const { error: testError } =
        await supabase.functions.invoke("send-push", {
          body: {
            title: "Western Bill",
            body: "Push notifications are now enabled on this device.",
            url: "/western-bill/"
          }
        });

      if (testError) {
        console.error("Push test failed:", testError);
      }
    } catch (error) {
      console.error("Push notification setup:", error);
    }
  }

  window.addEventListener("pointerdown", enablePush);
  window.addEventListener("click", enablePush);
  window.addEventListener("keydown", enablePush);
}
