import { describe, expect, it } from "vitest";
import {
	isBooleanTag,
	isCollectionTag,
	isEnumTag,
	isReferenceTag,
	isStringOnlyTag,
	toBooleanValue,
	toReferenceValue,
} from "../src/parser.js";
import { parseXML } from "../src/index.js";

/**
 * Deux niveaux de tests :
 *
 *   - Unitaires, directement sur les fonctions pures exportées par
 *     `parser.ts` (`isStringOnlyTag`/`isReferenceTag`/`isEnumTag`/
 *     `isBooleanTag`/`isCollectionTag`, `toReferenceValue`/
 *     `toBooleanValue`) : rapides, sans XML, couvrent les cas limites
 *     (espacement, valeurs inattendues).
 *   - Via `parseXML()` sur des fragments XML minimaux : vérifient le câblage
 *     réel (que `normalize()` appelle la bonne fonction pour la bonne clé,
 *     que `tagValueProcessor` empêche bien la coercion prématurée par
 *     fast-xml-parser). Ces fragments sont sans rapport avec un DPE réel ni
 *     un XSD précis : ils isolent le mécanisme de normalisation,
 *     indépendamment de la structure complète testée ailleurs sur les
 *     fixtures réelles (`fixtures.test.ts`). `normalize()`
 *     s'applique récursivement quelle que soit la profondeur : les tags
 *     d'intérêt sont donc placés à la racine de `<dpe>` par simplicité, sans
 *     respecter la position réelle du XSD.
 */

/** Parse un fragment `<dpe>...</dpe>` et retourne l'objet brut. */
function parseRaw(xml: string): Record<string, unknown> {
	return parseXML(xml) as Record<string, unknown>;
}

describe("isStringOnlyTag / isReferenceTag / isEnumTag / isBooleanTag / isCollectionTag", () => {
	it("isStringOnlyTag : reconnaît un tag de STRING_ONLY_TAGS, rejette le reste", () => {
		expect(isStringOnlyTag("siren_proprietaire")).toBe(true);
		expect(isStringOnlyTag("surface_habitable_logement")).toBe(false);
	});

	// Régression : type XSD xs:string, contenu générique ressemblant souvent
	// à un nombre (fiche_technique_collection.*.sous_fiche_technique_collection.*.valeur)
	// — 15194 occurrences en échec sur le corpus réel avant cet ajout, à elle
	// seule la plus grosse source d'échec constatée.
	it("isStringOnlyTag : reconnaît l'ajout dérivé du XSD (valeur, type xs:string générique)", () => {
		expect(isStringOnlyTag("valeur")).toBe(true);
	});

	it("isReferenceTag : reconnaît un tag de REFERENCE_TAGS, rejette le reste", () => {
		expect(isReferenceTag("reference")).toBe(true);
		expect(isReferenceTag("reference_paroi")).toBe(true);
		expect(isReferenceTag("siren_proprietaire")).toBe(false);
	});

	it("isEnumTag : reconnaît un préfixe enum_, rejette le reste", () => {
		expect(isEnumTag("enum_version_id")).toBe(true);
		expect(isEnumTag("enumerable")).toBe(false); // préfixe, pas une simple inclusion
		expect(isEnumTag("version_id")).toBe(false);
	});

	// Régression : XSD `s_qualite` (base xs:int, énumération fermée "1"-"4"),
	// sans préfixe enum_ — échouait sur 100% du corpus réel avant l'ajout de
	// NAMED_ENUM_TAGS (valeur "4" restait un number au lieu d'un string).
	it("isEnumTag : reconnaît aussi les énumérations XSD fermées sans préfixe enum_ (NAMED_ENUM_TAGS)", () => {
		expect(isEnumTag("qualite_isol_enveloppe")).toBe(true);
		expect(isEnumTag("qualite_isol_mur")).toBe(true);
		expect(isEnumTag("ban_type")).toBe(true);
	});

	it("isBooleanTag : reconnaît un tag de BOOLEAN_TAGS, rejette le reste", () => {
		expect(isBooleanTag("presence_joint")).toBe(true);
		expect(isBooleanTag("siren_proprietaire")).toBe(false);
	});

	// Régression : type XSD `s_oui_non` (comme les autres BOOLEAN_TAGS),
	// manquait à la liste curée à la main — échouait systématiquement sur le
	// corpus réel (ex. paroi_ancienne dans mur_collection.*.donnee_entree).
	it("isBooleanTag : reconnaît les ajouts dérivés systématiquement des XSD (s_oui_non)", () => {
		expect(isBooleanTag("paroi_ancienne")).toBe(true);
		expect(isBooleanTag("consentement_proprietaire")).toBe(true);
	});

	it("isCollectionTag : reconnaît un suffixe _collection, rejette le reste", () => {
		expect(isCollectionTag("mur_collection")).toBe(true);
		expect(isCollectionTag("mur")).toBe(false);
	});
});

describe("toReferenceValue", () => {
	it("met en minuscule une référence string", () => {
		expect(toReferenceValue("ABC-123")).toBe("abc-123");
	});

	it("réduit les espaces internes multiples à un seul (double espacement irrégulier ADEME constaté sur le corpus réel)", () => {
		expect(toReferenceValue("mur  1")).toBe("mur 1");
		expect(toReferenceValue("pont   thermique  1")).toBe("pont thermique 1");
	});

	it("retire les espaces de bord", () => {
		expect(toReferenceValue("  mur 1  ")).toBe("mur 1");
	});
});

describe("toBooleanValue", () => {
	it('mappe "1" à true et "0" à false', () => {
		expect(toBooleanValue("1")).toBe(true);
		expect(toBooleanValue("0")).toBe(false);
	});

	it("retourne null pour toute valeur hors {0,1}", () => {
		expect(toBooleanValue("oui")).toBeNull();
		expect(toBooleanValue("2")).toBeNull();
	});
});

describe("parseXML — STRING_ONLY_TAGS", () => {
	// Régression : champs xs:string des XSD absents de la liste, convertis en
	// number ou boolean selon leur contenu.
	it.each([
		["nom", "0123"],
		["numero_dpe", "2233E1234567"],
		["mail", "true"],
		["label_brut", "0x1F"],
		["classe_bilan_dpe", "E"],
		["description_travaux", "2"],
	])("préserve %s (%s) en string", (tag, value) => {
		expect(parseRaw(`<dpe><${tag}>${value}</${tag}></dpe>`)[tag]).toBe(value);
	});

	// `description_travaux` : texte dans les DPE, élément dans les Audits.
	it("conserve les enfants d'un tag texte porteur d'enfants (Audit)", () => {
		expect(
			parseRaw(
				"<audit><description_travaux_collection><description_travaux><description>1</description></description_travaux></description_travaux_collection></audit>",
			),
		).toEqual({ description_travaux_collection: [{ description: "1" }] });
	});

	it("convertit un contenu vide en null", () => {
		expect(parseRaw("<dpe><nom></nom><mail xsi:nil='true'/></dpe>")).toEqual({
			nom: null,
			mail: null,
		});
	});

	it("préserve une valeur décimale (enum_version_id) en string plutôt que number", () => {
		const dpe = parseRaw("<dpe><enum_version_id>2.6</enum_version_id></dpe>");

		expect(typeof dpe["enum_version_id"]).toBe("string");
		expect(dpe["enum_version_id"]).toBe("2.6");
	});

	it("préserve une valeur entière (siren_proprietaire) en string plutôt que number", () => {
		const dpe = parseRaw(
			"<dpe><siren_proprietaire>123456789</siren_proprietaire></dpe>",
		);

		expect(typeof dpe["siren_proprietaire"]).toBe("string");
		expect(dpe["siren_proprietaire"]).toBe("123456789");
	});

	it("laisse un tag numérique hors STRING_ONLY_TAGS être converti en number (contre-exemple)", () => {
		const dpe = parseRaw(
			"<dpe><surface_habitable_logement>75.5</surface_habitable_logement></dpe>",
		);

		expect(typeof dpe["surface_habitable_logement"]).toBe("number");
		expect(dpe["surface_habitable_logement"]).toBe(75.5);
	});

	// Régression : `<cout>-0</cout>` restait une chaîne (audit A24500092380Y).
	// `toBe` distingue `0` de `-0`.
	it.each(["0", "-0", "-0.0", "-0.00"])("convertit %s en 0", (value) => {
		expect(parseRaw(`<dpe><cout>${value}</cout></dpe>`)["cout"]).toBe(0);
	});

	it("conserve -0 en chaîne dans un tag textuel", () => {
		expect(parseRaw("<dpe><nom>-0</nom></dpe>")["nom"]).toBe("-0");
	});

	it.each([
		["-0.5", -0.5],
		["-1", -1],
		["-10", -10],
	])("conserve le signe de %s", (value, expected) => {
		expect(parseRaw(`<dpe><cout>${value}</cout></dpe>`)["cout"]).toBe(expected);
	});
});

describe("parseXML — REFERENCE_TAGS", () => {
	it("met en minuscule et retire les espaces superflus", () => {
		const dpe = parseRaw("<dpe><reference>  ABC-123  </reference></dpe>");

		expect(dpe["reference"]).toBe("abc-123");
	});

	it("force en string une référence dont le contenu est purement numérique", () => {
		// Sans protection, fast-xml-parser convertirait "123" en number 123
		// (aucun tag REFERENCE_TAGS n'est dans STRING_ONLY_TAGS).
		const dpe = parseRaw("<dpe><reference>123</reference></dpe>");

		expect(typeof dpe["reference"]).toBe("string");
		expect(dpe["reference"]).toBe("123");
	});
});

describe("parseXML — enum_*", () => {
	it('préserve la valeur "0" d\'une énumération réelle (consentement_formulaire)', () => {
		const dpe = parseRaw(
			"<dpe><enum_consentement_formulaire_id>0</enum_consentement_formulaire_id></dpe>",
		);

		expect(dpe["enum_consentement_formulaire_id"]).toBe("0");
	});
});

describe("parseXML — BOOLEAN_TAGS", () => {
	it("mappe 1/0 à true/false quelle que soit la coercion fast-xml-parser en amont", () => {
		const dpe = parseRaw(
			"<dpe><presence_joint>1</presence_joint><brasseur_air>0</brasseur_air></dpe>",
		);

		expect(dpe["presence_joint"]).toBe(true);
		expect(dpe["brasseur_air"]).toBe(false);
	});

	it("un tag booléen vide devient null", () => {
		const dpe = parseRaw("<dpe><presence_joint></presence_joint></dpe>");

		expect(dpe["presence_joint"]).toBeNull();
	});
});

describe("parseXML — collections *_collection", () => {
	it("aplatit une collection à plusieurs éléments en tableau", () => {
		const dpe = parseRaw(
			"<dpe><mur_collection><mur><reference>A</reference></mur><mur><reference>B</reference></mur></mur_collection></dpe>",
		);
		const murs = dpe["mur_collection"] as Array<Record<string, unknown>>;

		expect(Array.isArray(murs)).toBe(true);
		expect(murs).toHaveLength(2);
		// La normalisation (REFERENCE_TAGS) s'applique aussi à l'intérieur
		// d'une collection, pas seulement au premier niveau.
		expect(murs[0]?.["reference"]).toBe("a");
		expect(murs[1]?.["reference"]).toBe("b");
	});

	it("garde un tableau (et non un objet) pour une collection à un seul élément", () => {
		const dpe = parseRaw(
			"<dpe><mur_collection><mur><reference>A</reference></mur></mur_collection></dpe>",
		);
		const murs = dpe["mur_collection"] as Array<Record<string, unknown>>;

		expect(Array.isArray(murs)).toBe(true);
		expect(murs).toHaveLength(1);
	});

	it("transforme une collection vide en tableau vide", () => {
		const withEmptyTags = parseRaw(
			"<dpe><mur_collection></mur_collection></dpe>",
		);
		const withSelfClosingTag = parseRaw("<dpe><mur_collection/></dpe>");

		expect(withEmptyTags["mur_collection"]).toEqual([]);
		expect(withSelfClosingTag["mur_collection"]).toEqual([]);
	});

	// Régression : seul l'enfant homonyme du préfixe était conservé.
	it("conserve les éléments dont le nom diffère du préfixe de la collection", () => {
		const audit = parseRaw(
			"<audit><recommandation_auditeur_collection><recommandation_scenario><recommandation>a</recommandation></recommandation_scenario></recommandation_auditeur_collection></audit>",
		);

		expect(audit["recommandation_auditeur_collection"]).toEqual([
			{ recommandation: "a" },
		]);
	});

	// Régression : les références étaient fusionnées en une seule ("a,b").
	it("normalise chaque élément d'une collection de références", () => {
		const audit = parseRaw(
			"<audit><reference_collection><reference>Mur  1</reference><reference>2</reference></reference_collection></audit>",
		);

		expect(audit["reference_collection"]).toEqual(["mur 1", "2"]);
	});

	it("retire les éléments vides (xsi:nil)", () => {
		const dpe = parseRaw(
			"<dpe><mur_collection><mur xsi:nil='true'/><mur><reference>A</reference></mur></mur_collection></dpe>",
		);

		expect(dpe["mur_collection"]).toEqual([{ reference: "a" }]);
	});
});

describe("parseXML — entités XML", () => {
	it("décode les références de caractères et les entités prédéfinies", () => {
		expect(
			parseRaw(
				"<dpe><description>Fen&#xEA;tre &#233; &lt;1,7 &amp; 2</description><reference>Fen&#xCA;tre</reference></dpe>",
			),
		).toEqual({ description: "Fenêtre é <1,7 & 2", reference: "fenêtre" });
	});

	it("ne décode qu'une fois", () => {
		expect(
			parseRaw("<dpe><description>&amp;#xE9;</description></dpe>"),
		).toEqual({ description: "&#xE9;" });
	});

	// Régression : fast-xml-parser limite par défaut à 1000 entités par
	// document, seuil dépassé par 7 fixtures réelles.
	it("ne limite pas le nombre d'entités", () => {
		expect(
			parseRaw(`<dpe><description>${"&#xE9;".repeat(5000)}</description></dpe>`),
		).toEqual({ description: "é".repeat(5000) });
	});
});

describe("parseXML — XML mal formé", () => {
	it.each([
		["chaîne vide", ""],
		["espaces seuls", "  \n\t"],
		["texte non XML", "foo"],
		["document tronqué", "<dpe><a>1</a><b>2"],
		["balise tronquée", "<dpe><a>1</a><b"],
		["balise non fermée", "<dpe><a>1</dpe>"],
		["texte hors racine", "foo<dpe><a>1</a></dpe>"],
		["plusieurs racines", "<dpe><a>1</a></dpe><audit><b>2</b></audit>"],
	])("lève une erreur : %s", (_, xml) => {
		expect(() => parseXML(xml)).toThrow(Error);
	});

	it("localise l'erreur (ligne) dans le message", () => {
		expect(() => parseXML("<dpe>\n<a>1</dpe>")).toThrow(/:2:/);
	});
});

describe("parseXML — racine sans élément enfant", () => {
	// Contenu non contrôlé : rejeté par `ademe-schemas`.
	it.each([
		["vide", "<dpe></dpe>", null],
		["auto-fermante", "<dpe/>", null],
		["texte seul", "<dpe>foo</dpe>", "foo"],
	])("%s", (_, xml, expected) => {
		expect(parseXML(xml)).toBe(expected);
	});
});

describe("parser — prologue XML", () => {
	it("ignore la déclaration, les instructions de traitement et les commentaires", () => {
		const xml =
			"<?xml version='1.0' encoding='UTF-8'?>" +
			"<?xml-stylesheet href='style.xsl'?>" +
			"<!-- commentaire -->" +
			"<dpe><foo>bar</foo></dpe>";
		expect(parseXML(xml)).toEqual({ foo: "bar" });
	});
});

describe("parser — attributs XML", () => {
	it("ignore les attributs de la racine (id/hashkey/version) — non mappés dans ademe-schemas", () => {
		const dpe = parseRaw(
			'<dpe id="007" hashkey="h1" version="1.0"><foo>bar</foo></dpe>',
		);

		expect(dpe).toEqual({ foo: "bar" });
		expect(dpe["id"]).toBeUndefined();
		expect(dpe["hashkey"]).toBeUndefined();
		expect(dpe["version"]).toBeUndefined();
	});
});

describe("parser - return root node", () => {
	it("<dpe> root node is returned", () => {
		const xml = "<dpe><foo>foo</foo></dpe>";
		const data = parseRaw(xml);
		expect(data).toEqual({ foo: "foo" });
	});

	it("<audit> root node is returned", () => {
		const xml = "<audit><foo>foo</foo></audit>";
		const data = parseRaw(xml);
		expect(data).toEqual({ foo: "foo" });
	});
});
