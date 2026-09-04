import { describe, expect, it } from "vitest";
import { POST as pull } from "@/app/api/pull/route";
import { POST as finish } from "@/app/api/pull/finish/route";
import { POST as promo } from "@/app/api/promo/route";
import { GET as machines } from "@/app/api/machines/route";
import { GET as recent } from "@/app/api/pulls/recent/route";
import { drawItem, getRecentPulls, ITEMS, rarityFor, SYNTHETIC_EVERY_MS } from "@/lib/mock-data";

const post = (body: object) =>
	new Request("http://x", { method: "POST", body: JSON.stringify({ signature: `sig-${Math.random()}`, ...body }) });

describe("api", () => {
	it("GET /api/machines returns 4 machines", async () => {
		const data = await (await machines()).json();
		expect(data).toHaveLength(4);
	});
	it("POST /api/pull returns qty items", async () => {
		const res = await pull(post({ machineId: "gold", qty: 3 }));
		const data = await res.json();
		expect(data.items).toHaveLength(3);
		expect(new Date(data.expiresAt).getTime()).toBeGreaterThan(Date.now());
	});
	it("recent feed adds one synthetic pull per interval, newest first, capped at 50", () => {
		const t0 = Date.now() + SYNTHETIC_EVERY_MS;
		const first = getRecentPulls(t0);
		expect(getRecentPulls(t0 + 1)).toHaveLength(first.length);
		const later = getRecentPulls(t0 + SYNTHETIC_EVERY_MS);
		expect(later).toHaveLength(first.length + 1);
		expect(later[1].id).toBe(first[0].id);
		for (let i = 2; i < 40; i++) getRecentPulls(t0 + i * SYNTHETIC_EVERY_MS);
		expect(getRecentPulls(t0 + 41 * SYNTHETIC_EVERY_MS).length).toBeLessThanOrEqual(50);
	});
	it("POST /api/pull/finish records the pull in the recent feed as You, once", async () => {
		const { pullId, items } = await (
			await pull(post({ machineId: "gold", qty: 2 }))
		).json();
		const before = (await (await recent()).json()).filter((p: { user: string }) => p.user === "You").length;
		expect((await (await finish(post({ pullId }))).json()).recorded).toBe(true);
		expect((await (await finish(post({ pullId }))).json()).recorded).toBe(false);
		const mine = (await (await recent()).json()).filter((p: { user: string }) => p.user === "You");
		expect(mine.length - before).toBe(2);
		expect(
			mine
				.slice(0, 2)
				.map((p: { user: string; item: { id: string } }) => [
					p.user,
					p.item.id,
				]),
		).toEqual(items.map((item: { id: string }) => ["You", item.id]));
	});
	it("POST /api/pull rejects qty outside 1..10", async () => {
		expect((await pull(post({ machineId: "gold", qty: 0 }))).status).toBe(
			400,
		);
		expect((await pull(post({ machineId: "gold", qty: 11 }))).status).toBe(
			400,
		);
	});
	it("POST /api/pull rejects unknown machineId", async () => {
		expect((await pull(post({ machineId: "nope", qty: 3 }))).status).toBe(
			400,
		);
	});
	it("POST /api/promo validates code", async () => {
		expect(
			await (await promo(post({ code: "beezie10" }))).json(),
		).toMatchObject({ valid: true, discount: 0.1 });
		expect(await (await promo(post({ code: "nope" }))).json()).toEqual({
			valid: false,
		});
	});
	it("rarityFor derives rarity from odds bands", () => {
		expect(rarityFor(8001)).toBe("ultra-rare");
		expect(rarityFor(8000)).toBe("rare");
		expect(rarityFor(5000)).toBe("uncommon");
		expect(rarityFor(1500)).toBe("common");
		expect(rarityFor(500)).toBe("base");
	});
	it("every item has swapValue <= fmv and matches its derived rarity", () => {
		for (const item of ITEMS) {
			expect(item.swapValue).toBeLessThanOrEqual(item.fmv);
			expect(item.rarity).toBe(rarityFor(item.fmv));
		}
	});

	it("drawItem rolls rarity by the odds table", () => {
		expect(drawItem(undefined, 0.1).rarity).toBe("ultra-rare");
		expect(drawItem(undefined, 1).rarity).toBe("rare");
		expect(drawItem(undefined, 3).rarity).toBe("uncommon");
		expect(drawItem(undefined, 10).rarity).toBe("common");
		expect(drawItem(undefined, 99.9).rarity).toBe("base");
	});
});
