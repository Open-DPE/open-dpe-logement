import { describe, expect, it } from "vitest";
import { createLimiter } from "../scripts/limiter.mjs";

/** Horloge simulée : `sleep` avance le temps sans attendre. */
function clock() {
	let time = 0;
	return {
		now: () => time,
		sleep: async (ms: number) => {
			time += ms;
		},
	};
}

/** Horodatages de `n` acquisitions successives. */
async function acquireAll(
	n: number,
	limits: { max: number; windowMs: number }[],
): Promise<number[]> {
	const { now, sleep } = clock();
	const times: number[] = [];
	const acquire = createLimiter(limits, { now, sleep });
	for (let i = 0; i < n; i++) {
		await acquire();
		times.push(now());
	}
	return times;
}

/** Nombre maximal d'acquisitions dans une fenêtre glissante. */
const peak = (times: number[], windowMs: number) =>
	Math.max(
		...times.map(
			(start) => times.filter((t) => t >= start && t < start + windowMs).length,
		),
	);

describe("createLimiter", () => {
	it("n'attend pas sous la limite", async () => {
		const times = await acquireAll(5, [{ max: 5, windowMs: 1000 }]);
		expect(times).toEqual([0, 0, 0, 0, 0]);
	});

	it("respecte la limite sur toute fenêtre glissante", async () => {
		const times = await acquireAll(12, [{ max: 5, windowMs: 1000 }]);
		expect(peak(times, 1000)).toBe(5);
		expect(Math.max(...times)).toBe(2000);
	});

	it("respecte simultanément plusieurs limites", async () => {
		const times = await acquireAll(25, [
			{ max: 5, windowMs: 1000 },
			{ max: 10, windowMs: 60_000 },
		]);
		expect(peak(times, 1000)).toBe(5);
		expect(peak(times, 60_000)).toBe(10);
	});

	it("respecte la limite pour des demandes concurrentes", async () => {
		const { now, sleep } = clock();
		const acquire = createLimiter([{ max: 5, windowMs: 1000 }], { now, sleep });

		await Promise.all(Array.from({ length: 12 }, () => acquire()));

		expect(now()).toBe(2000);
	});
});
