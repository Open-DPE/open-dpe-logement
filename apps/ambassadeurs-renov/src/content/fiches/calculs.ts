import type { Context, generateur as gen } from "@open-dpe-logement/client";

/**
 * Lectures du moteur partagées par les blocs « Dans ce logement » des fiches
 * des cartes et des gestes.
 */

/** Déperditions par poste (W/K) et total, tels qu'affichés par la carte. */
export function deperditions(engine: Context) {
	const dp = engine.evalue("enveloppe . dp");
	const pt = engine.evalue("enveloppe . pt");
	const dr = engine.evalue("ventilation . dr");
	const postes = {
		murs: dp.mur,
		toiture: dp.plancher_haut,
		planchers: dp.plancher_bas,
		baies: dp.baie,
		portes: dp.porte,
		pontsThermiques: pt,
		renouvellementAir: dr,
	};
	const total = Object.values(postes).reduce((acc, v) => acc + v, 0);
	return { ...postes, total };
}

/**
 * U moyen d'un type de paroi, pondéré par les surfaces déperditives, en
 * W/(m².K) : il correspond aux U affichés par le tableau des parois. Le
 * rapport déperditions / surface ne convient pas : il intègre le coefficient
 * de réduction des parois donnant sur un local non chauffé. `null` sans paroi.
 */
export function uMoyen(
	engine: Context,
	type: "mur" | "plancher_bas" | "plancher_haut" | "baie" | "porte",
): number | null {
	const { evalue, situation } = engine;
	const { enveloppe } = situation;

	// Couples (U, surface) de chaque paroi du type
	const parois: [number, number][] = (() => {
		switch (type) {
			case "mur":
				return enveloppe.murs.map((p) => [evalue("enveloppe . mur . u", p), evalue("enveloppe . mur . sdep", p)]);
			case "plancher_bas":
				return enveloppe.planchers_bas.map((p) => [evalue("enveloppe . plancher bas . u", p), evalue("enveloppe . plancher bas . sdep", p)]);
			case "plancher_haut":
				return enveloppe.planchers_hauts.map((p) => [evalue("enveloppe . plancher haut . u", p), evalue("enveloppe . plancher haut . sdep", p)]);
			case "baie":
				return enveloppe.baies.map((p) => [evalue("enveloppe . baie . u", p), evalue("enveloppe . baie . sdep", p)]);
			case "porte":
				return enveloppe.portes.map((p) => [evalue("enveloppe . porte . u", p), evalue("enveloppe . porte . sdep", p)]);
		}
	})();

	const surface = parois.reduce((acc, [, s]) => acc + s, 0);
	return surface > 0 ? parois.reduce((acc, [u, s]) => acc + u * s, 0) / surface : null;
}

/**
 * Générateur principal d'un usage : celui qui consomme le plus d'énergie
 * finale pour cet usage. Un générateur partagé par plusieurs systèmes n'est
 * compté qu'une fois.
 */
export function principal<G extends gen.Generateur>(
	engine: Context,
	usage: "chauffage" | "ecs" | "refroidissement",
	installations: ReadonlyArray<{ systemes: ReadonlyArray<{ generateur: G }> }>,
): { generateur: G; cef: number } | undefined {
	const uniques = new Map<string, G>();
	for (const { systemes } of installations)
		for (const { generateur } of systemes)
			uniques.set(generateur.reference, generateur);

	return [...uniques.values()]
		.map((generateur) => ({
			generateur,
			cef: engine.evalue("generateur . cef", generateur)[usage]?.total ?? 0,
		}))
		.sort((a, b) => b.cef - a.cef)[0];
}
