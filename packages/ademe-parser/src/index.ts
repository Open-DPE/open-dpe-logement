import {
	buildFailure,
	buildSuccess,
	type Result,
} from "@open-dpe-logement/common";
import { XMLValidator } from "fast-xml-parser";
import { ParserError } from "./errors.js";
import { isPlainObject, normalizeNode, parseTree } from "./parser.js";

export * from "./errors.js";

/**
 * Parse une ressource XML DPE/Audit en objet JS brut, normalisé pour
 * correspondre à la forme des types `ademe-models` (cf. README).
 *
 * Le XML a toujours un unique élément racine (`<dpe>` ou `<audit>`) : il est
 * déplié pour que ses champs se retrouvent directement au premier niveau de
 * l'objet retourné. Les attributs XML de la racine (`id`, `hashkey`,
 * `version`) ne sont pas mappés dans `ademe-models` et ne sont donc pas
 * conservés.
 *
 * Ne lève jamais : toute erreur est retournée sous forme de `Failure`
 * (`ParserError`, codes `MALFORMED_XML` / `INVALID_XML`).
 *
 * Limite connue : ne gère pas explicitement `xsi:nil="true"` sur les
 * éléments nillable (à date, non observé dans le corpus réel).
 */
export function parseXML(data: string): Result<Record<string, unknown>> {
	// fast-xml-parser ne vérifie pas la syntaxe au parsing : un document
	// tronqué ou mal balisé produirait silencieusement un objet partiel.
	const validation = XMLValidator.validate(data);
	if (validation !== true) {
		const { msg, line, col } = validation.err;
		const position = col ? `ligne ${line}, colonne ${col}` : `ligne ${line}`;
		return failure("MALFORMED_XML", `${msg} (${position})`);
	}

	let tree: Record<string, unknown>;
	try {
		tree = parseTree(data);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		return failure("MALFORMED_XML", message, error);
	}

	// XMLValidator accepte plusieurs éléments racine (`<dpe/><audit/>`),
	// pourtant interdits par la spécification XML.
	const roots = Object.keys(tree);
	if (roots.length !== 1) {
		return failure(
			"MALFORMED_XML",
			`Un unique élément racine est attendu (trouvé : ${roots.join(", ")})`,
		);
	}

	const [name] = roots as [string];
	const root = tree[name];
	if (!isPlainObject(root)) {
		return failure(
			"INVALID_XML",
			`L'élément racine <${name}> ne contient aucun élément enfant`,
		);
	}

	return buildSuccess(normalizeNode(root));
}

function failure(
	code: ParserError["code"],
	message: string,
	cause?: unknown,
): Result<never> {
	return buildFailure(new ParserError(code, message, { cause }));
}
