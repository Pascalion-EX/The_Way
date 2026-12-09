import { setTimeout } from "node:timers/promises";

export const id = "617000000000000000000001";
const image = `/uploads/${"a".repeat(64)}.webp`;
const profile = {
  _id: id, name: "CLS Test User", email: "cls@example.test", role: ["admin"],
  isAccountVerified: true, class: 2, phone: "01234567890",
};
const child = { _id: id, name: "CLS Test Child", grade: 2, age: 8 };
const lesson = { _id: id, title: "CLS Lesson", name: "CLS Lesson", year: 2, image, partitions: [{ title: "Introduction", body: "Lesson text" }] };
const game = { _id: id, name: "CLS Game", image, materials: "A ball", explanation: "Pass the ball in a circle." };
const activity = { ...game, name: "CLS Activity" };
const chant = { _id: id, title: "CLS Chant", category: "Hymn", image, lyrics: { english: "Chant text" } };
const prayer = { _id: id, title: "CLS Prayer", slides: { english: [{ text: "Prayer text", image }] } };
const camp = { _id: id, title: "CLS Trip", name: "Trip Team", years: [2], image, body: "Trip details", price: 10, paymentQrImage: image };
const event = { _id: id, title: "CLS Event", eventType: "church", startDate: "2026-12-09", allDay: true, years: [2] };
const records = { lessons: lesson, games: game, activities: activity, chants: chant, prayers: prayer, camps: camp };
const recordKeys = { lessons: "lesson", games: "game", activities: "activity", chants: "chant", prayers: "prayer", camps: "camp" };

export function mockPageApi(context, { session = "admin", empty = false, resultCount = 6 } = {}) {
  return context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== "127.0.0.1") return route.abort();
    const { pathname } = url;
    if (pathname.startsWith("/uploads/") || pathname.startsWith("/api/uploads/")) {
      await setTimeout(720);
      return route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="navy"/></svg>',
      });
    }
    if (!pathname.startsWith("/api/")) return route.continue();

    await setTimeout(pathname === "/api/user/data" ? 280 : 650);
    const [, , collection, key] = pathname.split("/");
    let payload;
    if (pathname === "/api/user/data") {
      if (session === "guest") return route.fulfill({ status: 401, json: { success: false } });
      payload = { userData: { ...profile, isAccountVerified: session !== "unverified" } };
    } else if (pathname === "/api/auth/login") {
      return route.fulfill({ status: 401, json: { success: false, message: "Invalid email or password" } });
    } else if (pathname === "/api/activities/year-1-3/schedule") {
      payload = { month: "2026-12", monthLabel: "December 2026", previousMonth: "2026-11", nextMonth: "2027-01",
        canEdit: true, entries: [{ date: "2026-12-09", dateLabel: "9 December", activity: "CLS Schedule" }] };
    } else if (pathname.endsWith("/applicants")) {
      payload = { applicants: [] };
    } else if (records[collection]) {
      if (key) {
        payload = { [recordKeys[collection]]: records[collection], variants: [lesson] };
      } else {
        const page = Number(url.searchParams.get("page")) || 1;
        const items = empty ? [] : Array.from({ length: resultCount }, (_, index) => ({
          ...records[collection], _id: (BigInt(`0x${id}`) + BigInt((page - 1) * 6 + index)).toString(16),
        }));
        payload = { [collection]: items, pagination: { page, pageSize: 6,
          totalItems: empty ? 0 : 12, totalPages: empty ? 1 : 2 } };
      }
    } else {
      payload = {
        "/api/admin/dashboard": { users: [profile], stats: { totalUsers: 1 } },
        "/api/attendance/children": { children: [child], access: { allClasses: true } },
        "/api/children": { children: [child] },
        "/api/curriculum": { curriculum: [{ _id: id, name: "CLS Curriculum", nodes: [],
          graph: { rootId: "root", nodes: [{ id: "root", label: "CLS Curriculum" }], edges: [] } }] },
        "/api/events": { events: [event] },
        [`/api/events/${id}`]: { event },
        "/api/notifications": { notifications: [{ _id: id, title: "CLS Notification", seen: false }] },
        "/api/video-requests": { requests: [] },
      }[pathname];
    }
    return route.fulfill({ json: { success: true, ...payload } });
  });
}
