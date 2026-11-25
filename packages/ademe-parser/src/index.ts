import { normalize, parser } from "./parser.js";

/**
 * Parse une ressource XML DPE/Audit en objet JS brut, normalisé pour
 * correspondre à la forme des types `ademe-schemas` (cf. README).
 *
 * Le XML a toujours un unique élément racine (`<dpe>` ou `<audit>`) : il est
 * déplié pour que ses champs se retrouvent directement au premier niveau de
 * l'objet retourné. Les attributs XML de la racine (`id`, `hashkey`,
 * `version`) ne sont pas mappés dans `ademe-schemas` et ne sont donc pas
 * conservés.
 *
 * Seule la syntaxe XML est contrôlée : la conformité du contenu relève
 * d'`ademe-schemas`, d'où un retour `unknown`.
 *
 * @throws {Error} XML mal formé (vide, tronqué, mal balisé...)
 */
export function parseXML(data: string): unknown {
	// `true` : contrôle la syntaxe avant le parsing. fast-xml-parser
	// restituerait sinon silencieusement un objet partiel.
	const [entry] = Object.entries<unknown>(parser.parse(data, true));
	if (!entry) return null;

	const [name, root] = entry;
	return normalize(root, name);
}
