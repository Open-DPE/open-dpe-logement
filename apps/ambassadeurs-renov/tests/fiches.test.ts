import { createContext } from "@open-dpe-logement/client";
import { loadFixtures } from "@open-dpe-logement/fixtures";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { FICHES } from "@/content/fiches";
import { FICHES_GESTES } from "@/content/gestes/fiches";

/**
 * Les blocs « Dans ce logement » évaluent des règles du moteur dont certaines
 * ne s'appliquent pas à tous les types de bâtiment (ex. confort d'été, non
 * défini pour un DPE immeuble). Chaque bloc doit s'afficher sans erreur pour
 * une maison, un appartement et un immeuble.
 */
const TYPES = ["maison", "appartement", "immeuble"] as const;

let parType: Record<(typeof TYPES)[number], Awaited<ReturnType<typeof loadFixtures>>>;

beforeAll(async () => {
	// Un appartement est un logement (`logement` renseigné) d'un bâtiment immeuble
	const methode = ({ batiment, logement }: { batiment: { type: string }; logement: unknown }) =>
		batiment.type === "maison" ? "maison" : logement ? "appartement" : "immeuble";
	const charger = (type: (typeof TYPES)[number]) =>
		loadFixtures({ size: 2, filter: ({ diagnostic }) => methode(diagnostic) === type });
	const [maison, appartement, immeuble] = await Promise.all(TYPES.map(charger));
	parType = { maison: maison!, appartement: appartement!, immeuble: immeuble! };
}, 180_000);

const fiches = [
	...Object.entries(FICHES).map(([slug, fiche]) => [`carte ${slug}`, fiche!] as const),
	...Object.entries(FICHES_GESTES).map(([id, fiche]) => [`geste ${id}`, fiche!] as const),
];

describe.each(TYPES)("Blocs « Dans ce logement » : %s", (type) => {
	it.each(fiches)("%s", (_, fiche) => {
		if (!fiche.contexte) return;
		for (const { diagnostic } of parType[type]) {
			const engine = createContext(diagnostic);
			const html = renderToStaticMarkup(createElement(fiche.contexte, { engine }));
			expect(html).not.toMatch(/NaN|undefined|Infinity/);
		}
	});
});
