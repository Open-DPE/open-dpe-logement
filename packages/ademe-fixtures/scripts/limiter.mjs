// @ts-check
import { setTimeout as wait } from "node:timers/promises";

/**
 * Limiteur de débit : chaque appel se résout dès que toutes les limites sont
 * respectées sur leur fenêtre glissante.
 *
 * @param {{ max: number, windowMs: number }[]} limits
 * @param {{ now?: () => number, sleep?: (ms: number) => Promise<unknown> }} [clock]
 * @returns {() => Promise<void>}
 */
export function createLimiter(
	limits,
	{ now = () => performance.now(), sleep = (ms) => wait(ms) } = {},
) {
	const history = Math.max(...limits.map(({ max }) => max));
	/** @type {number[]} Horodatages des derniers appels, du plus ancien au plus récent */
	const times = [];

	return async function acquire() {
		for (;;) {
			const time = now();
			const delay = Math.max(
				...limits.map(({ max, windowMs }) => {
					const oldest = times.at(-max);
					return oldest === undefined ? 0 : oldest + windowMs - time;
				}),
			);
			// Aucune attente entre contrôle et enregistrement : sûr en concurrence
			if (delay <= 0) {
				times.push(time);
				if (times.length > history) times.shift();
				return;
			}
			await sleep(delay);
		}
	};
}
