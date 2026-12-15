// Browser notifications for weather alerts and due tasks.
export const notificationsSupported = () => "Notification" in window;
export const notificationPermission = () => (notificationsSupported() ? Notification.permission : "unsupported");

export async function requestNotifications() {
    if (!notificationsSupported()) return "unsupported";
    return Notification.requestPermission();
}

export async function notify(title, body, tag) {
    if (notificationPermission() !== "granted") return false;
    const options = { body, tag, icon: `${import.meta.env.BASE_URL}icons/icon-192.png`, badge: `${import.meta.env.BASE_URL}icons/badge-96.png` };
    try {
        const reg = await navigator.serviceWorker?.getRegistration?.();
        if (reg) { await reg.showNotification(title, options); return true; }
        new Notification(title, options);
        return true;
    } catch {
        return false;
    }
}
