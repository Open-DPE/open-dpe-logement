import { common, diagnostic, enveloppe } from "@open-dpe-logement/schemas";
import { afterEach, describe, expect, it } from "vitest";
import "../src/index.js";
import { mount } from "./helpers.js";

const etiquettes = Object.values(diagnostic.Etiquette);

/** Composants SVG : attribut discriminant et valeurs. */
const COMPOSANTS: [string, string, string[]][] = [
	["etiquette-climat", "value", etiquettes],
	["etiquette-energie", "value", etiquettes],
	["icon", "name", ["passoire", "enveloppe"]],
	["icon-confort-ete", "value", Object.values(enveloppe.ConfortEte)],
	["icon-energie", "value", Object.values(common.Energie)],
	["icon-etiquette", "value", etiquettes],
	["icon-usage", "value", Object.values(common.Usage)],
];

/** Nombre de paramètres par commande de tracé (SVG 2, § 9.3). */
const PARAMETRES: Record<string, number> = {
	M: 2,
	L: 2,
	H: 1,
	V: 1,
	C: 6,
	S: 4,
	Q: 4,
	T: 2,
	A: 7,
	Z: 0,
};

/** Commandes au nombre de paramètres incorrect : le navigateur y interrompt le tracé. */
function commandesInvalides(d: string): string[] {
	// `e` est exclu des commandes : notation scientifique (1e-05)
	const commandes = d.match(/[a-df-z][^a-df-z]*/gi) ?? [];
	return commandes.filter((commande) => {
		const attendu = PARAMETRES[commande.charAt(0).toUpperCase()];
		const nombre =
			commande.slice(1).match(/-?(\d+\.?\d*|\.\d+)(e-?\d+)?/gi)?.length ?? 0;
		if (attendu === undefined) return true;
		if (attendu === 0) return nombre !== 0;
		return nombre === 0 || nombre % attendu !== 0;
	});
}

describe("tracés SVG", () => {
	afterEach(() => {
		document.body.innerHTML = "";
	});

	const cases = COMPOSANTS.flatMap(([composant, attribut, valeurs]) =>
		valeurs.map((valeur) => [composant, attribut, valeur] as const),
	);

	it.each(cases)("%s %s='%s' : tracés valides", (composant, attribut, valeur) => {
		const el = document.createElement(`open-dpe-logement-${composant}`);
		el.setAttribute(attribut, valeur);
		mount(el);
		const traces = [...(el.shadowRoot?.querySelectorAll("path") ?? [])].map(
			(path) => path.getAttribute("d") ?? "",
		);
		expect(traces).not.toEqual([]);
		expect(traces.flatMap(commandesInvalides)).toEqual([]);
	});
});
