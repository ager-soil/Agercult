// App-wide state: profile, selected farm, and a small event bus.
import { db, getSetting, setSetting } from "./db.js";

const bus = new EventTarget();
export const store = { profile: null, farmId: null };

export const on = (name, fn) => { bus.addEventListener(name, fn); return () => bus.removeEventListener(name, fn); };
export const emit = (name, detail) => bus.dispatchEvent(new CustomEvent(name, { detail }));

export async function loadStore() {
    store.profile = (await db.profile.get("me")) || null;
    let farmId = await getSetting("currentFarm", null);
    if (farmId && !(await db.farms.get(farmId))) farmId = null;
    if (!farmId) farmId = (await db.farms.orderBy("createdAt").first())?.id ?? null;
    store.farmId = farmId;
}

export async function setCurrentFarm(id) {
    store.farmId = id;
    await setSetting("currentFarm", id);
    emit("farmchange", id);
}

export const currentFarm = () => (store.farmId ? db.farms.get(store.farmId) : Promise.resolve(null));
