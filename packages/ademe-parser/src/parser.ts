import { XMLParser } from "fast-xml-parser";

/**
 * Champs de type `xs:string` dans les XSD DPE (v2 à v2.6) et Audit (v2.0 à
 * v2.5), dont le contenu peut être numérique en apparence (ex. SIREN,
 * téléphone, numéro fiscal local...). fast-xml-parser convertirait sinon leur
 * valeur en number. Les énumérations
 * (`enum_xxxx`, ex. `enum_version_id` : "1" | "1.1" | "2" | ...) suivent la
 * même logique mais sont traitées séparément ci-dessous (`isEnumTag`),
 * conformément à la règle documentée dans le README.
 */
const STRING_ONLY_TAGS = new Set([
	"siren_proprietaire",
	"siren_formulaire",
	"numero_fiscal_local",
	"id_batiment_rnb",
	"rpls_log_id",
	"rpls_org_id",
	"immatriculation_copropriete",
	"invar_logement",
	"telephone",
	"version_logiciel",
	"version_moteur_calcul",
	"dpe_a_remplacer",
	"reference_interne_projet",
	"dpe_immeuble_associe",
	// BAN / adresse_bien : codes à préserver tels quels (zéros significatifs,
	// ex. code postal "02100" -> deviendrait 2100 en number sans ce garde).
	// Même logique que SIREN/numero_fiscal_local ci-dessus. Trouvé via le
	// corpus réel de fixtures (ademe-schemas/tests/fixtures.test.ts).
	"code_postal_brut",
	"ban_postcode",
	"ban_citycode",
	"ban_housenumber",
	"ban_id",
	"compl_ref_batiment",
	"compl_ref_logement",
	"nom_commune_brut",
	// Identifiant parcellaire cadastral : peut prendre une forme "lettre +
	// chiffres" (ex. "E410") qui collisionne avec la détection de notation
	// scientifique de strnum (fast-xml-parser) -- "E410" est interprété comme
	// une notation "E<exposant>" à mantisse vide et devient NaN. Constaté via
	// le corpus réel (ademe-schemas/tests/fixtures.test.ts).
	"idpar",
	// XSD (DPE et Audit) : type="xs:string", champ générique dont le contenu
	// ressemble souvent à un nombre (fiche_technique_collection > ...
	// sous_fiche_technique > valeur). Trouvé via le corpus réel de fixtures
	// (ademe-schemas/tests/fixtures.test.ts) : sans ce garde, une valeur "1"
	// devient le number 1.
	"valeur",
	// Texte libre (souvent de mauvaise qualité de saisie -- un diagnostiqueur
	// y entre parfois un simple nombre : "1.75", "1", "2"...) mais jamais
	// numérique au sens du XSD (toujours type="xs:string"). Constaté sur le
	// corpus réel (baie_vitree/donnee_entree/description,
	// dpe_immeuble/logement_visite_collection/description).
	"description",
	// Autres champs `xs:string` des XSD, par ordre alphabétique.
	"adresse_auditeur",
	"adresse_brut",
	"adresse_diagnostiqueur",
	"aide_financiere_locale",
	"aide_financiere_nationale",
	"audit_a_remplacer",
	"avertissement_travaux",
	"ban_city",
	"ban_id_ban_adresse",
	"ban_label",
	"ban_street",
	"categorie_geste_entretien",
	"commentaire_travaux",
	"compl_nom_residence",
	"compl_ref_cage_escalier",
	"conseil",
	"derogation_economique_detail",
	"derogation_technique_detail",
	"derogation_ventilation_detail",
	"description_etat_systeme",
	// Texte (DPE) ou élément porteur d'enfants (Audit) : seul le texte est
	// concerné par la conversion.
	"description_travaux",
	"detail_origine_donnee",
	"entreprise_auditeur",
	"entreprise_diagnostiqueur",
	"explications_personnalisees",
	"identifiant_reseau_chaleur",
	"label_adresse",
	"label_adresse_avec_complement",
	"label_brut",
	"label_brut_avec_complement",
	"mail",
	"mail_auditeur",
	"mail_diagnostiqueur",
	"motif_remplacement",
	"nom",
	"nom_auditeur",
	"nom_diagnostiqueur",
	"nom_formulaire",
	"nom_organisme_qualification",
	"nom_proprietaire",
	"nom_proprietaire_installation_commune",
	"nom_scenario",
	"numero_certification_auditeur",
	"numero_certification_diagnostiqueur",
	"numero_dpe",
	"numero_matricule_national",
	"numero_qualification",
	"numero_siret",
	"observations_auditeur",
	"organisme_certificateur",
	"performance_recommande",
	"prenom_auditeur",
	"prenom_diagnostiqueur",
	"recommandation",
	"ref_produit_fr",
	"ref_produit_generateur_ch",
	"ref_produit_generateur_ecs",
	"ref_produit_ventilation",
	"telephone_auditeur",
	"telephone_diagnostiqueur",
	"uri_interne_image",
	// Absent des XSD, renseigné à la racine des exports XML (cf. README
	// d'`ademe-schemas`).
	"numero_audit",
]);

/**
 * Champs dont le type XSD est une énumération fermée (`<xs:enumeration>`,
 * base `xs:int` ou `xs:string`) mais dont le nom ne suit pas la convention
 * `enum_*` — donc invisibles pour `isEnumTag` sans cette liste explicite.
 * Dérivée en comparant systématiquement chaque XSD (DPE v2 à v2.6, Audit
 * v2.0 à v2.5) aux listes de tags existantes, suite à la découverte que
 * `qualite_isol_enveloppe` (type `s_qualite`, base `xs:int`, valeurs
 * "1"/"2"/"3"/"4") échouait sur 100% du corpus réel de fixtures faute
 * d'être reconnu comme énumération.
 */
const NAMED_ENUM_TAGS = new Set([
	"ban_type",
	"classe_bilan_dpe",
	"classe_conso_energie",
	"classe_emission_ges",
	"qualite_isol",
	"qualite_isol_enveloppe",
	"qualite_isol_menuiserie",
	"qualite_isol_mur",
	"qualite_isol_plancher_bas",
	"qualite_isol_plancher_haut_comble_amenage",
	"qualite_isol_plancher_haut_comble_perdu",
	"qualite_isol_plancher_haut_toit_terrasse",
]);

const COLLECTION_SUFFIX = "_collection";

const REFERENCE_TAGS = new Set([
	"reference",
	"reference_1",
	"reference_2",
	"reference_lnc",
	"reference_paroi",
	"reference_generateur_mixte",
]);

/**
 * Dérivée systématiquement des XSD DPE (v2 à v2.6) et Audit (v2.0 à v2.5) :
 * tout élément `type="s_oui_non"`, quelle que soit sa position. Les deux
 * derniers (`consentement_proprietaire`, `paroi_ancienne`) manquaient à
 * cette liste (curée à la main jusqu'ici) et faisaient systématiquement
 * échouer la validation Zod sur le corpus réel de fixtures.
 */
const BOOLEAN_TAGS = new Set([
	"appartement_non_visite",
	"aspect_traversant",
	"batiment_materiaux_anciens",
	"brasseur_air",
	"calcul_ue",
	"consentement_proprietaire",
	"double_fenetre",
	"enduit_isolant_paroi_ancienne",
	"inertie_lourde",
	"inertie_paroi_verticale_lourd",
	"inertie_plancher_bas_lourd",
	"inertie_plancher_haut_lourd",
	"isolation_toiture",
	"paroi_ancienne",
	"paroi_lourde",
	"personne_morale",
	"plusieurs_facade_exposee",
	"position_volume_chauffe",
	"position_volume_chauffe_stockage",
	"presence_joint",
	"presence_production_pv",
	"presence_protection_solaire_hors_fermeture",
	"presence_regulation_combustion",
	"presence_retour_isolation",
	"presence_ventouse",
	"protection_solaire_exterieure",
	"reseau_distribution_isole",
	"ventilation_post_2012",
	"vitrage_vir",
]);

export function isStringOnlyTag(tagName: string): boolean {
	return STRING_ONLY_TAGS.has(tagName);
}

export function isCollectionTag(tagName: string): boolean {
	return tagName.endsWith(COLLECTION_SUFFIX);
}

export function isReferenceTag(tagName: string): boolean {
	return REFERENCE_TAGS.has(tagName);
}

export function isBooleanTag(tagName: string): boolean {
	return BOOLEAN_TAGS.has(tagName);
}

/** Préfixe `enum_*`, ou un des champs de `NAMED_ENUM_TAGS` (énumération XSD fermée sans ce préfixe). */
export function isEnumTag(tagName: string): boolean {
	return tagName.startsWith("enum_") || NAMED_ENUM_TAGS.has(tagName);
}

/** Tags dont la valeur doit rester la chaîne brute du XML. */
function isRawTag(tagName: string): boolean {
	return (
		isStringOnlyTag(tagName) ||
		isReferenceTag(tagName) ||
		isEnumTag(tagName) ||
		isBooleanTag(tagName)
	);
}

/**
 * REFERENCE_TAGS : identifiant de référencement interne, normalisé en
 * minuscules et en espacement (espaces de bord retirés, espaces internes
 * multiples réduits à un seul).
 *
 * Le XML ADEME contient des références au double espacement irrégulier
 * (ex. `"mur  1"` sur un pont thermique référençant un mur nommé `"mur 1"`
 * par ailleurs, observé sur le corpus réel) — une même référence
 * conceptuelle, corrompue par une saisie ou un export ADEME imparfait, pas
 * deux entités distinctes. Sans cette normalisation, aucune comparaison
 * stricte en aval (mapper, moteur...) ne peut faire le lien.
 */
export function toReferenceValue(value: string): string {
	return value.toLowerCase().trim().replace(/\s+/g, " ");
}

/**
 * BOOLEAN_TAGS : mappe le `s_oui_non` XSD (`xs:int {0: non, 1: oui}`) vers
 * un boolean, `null` pour une valeur inattendue.
 */
export function toBooleanValue(value: string): boolean | null {
	switch (value) {
		case "1":
			return true;
		case "0":
			return false;
		default:
			return null;
	}
}

/** Objet au sens de l'arbre XML (élément porteur d'enfants), hors tableau. */
function isPlainObject(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Normalise récursivement un élément XML issu de fast-xml-parser :
 * - convertit un contenu vide en `null`
 * - applique les conversions par tag (REFERENCE_TAGS, BOOLEAN_TAGS) ; les
 *   autres valeurs sont déjà converties par le parser (cf.
 *   `tagValueProcessor`)
 * - aplatit les collections (cf. `normalizeCollection`)
 */
export function normalize(value: unknown, tagName: string): unknown {
	if (isCollectionTag(tagName)) return normalizeCollection(value);
	if (Array.isArray(value)) {
		return value.map((item) => normalize(item, tagName));
	}
	if (isPlainObject(value)) {
		return Object.fromEntries(
			Object.entries(value).map(([key, child]) => [key, normalize(child, key)]),
		);
	}
	// Seule la chaîne vide est une absence de contenu : `0` est une valeur.
	if (value === "") return null;
	if (typeof value === "string" && isReferenceTag(tagName)) {
		return toReferenceValue(value);
	}
	if (typeof value === "string" && isBooleanTag(tagName)) {
		return toBooleanValue(value);
	}
	return value;
}

/**
 * Aplatit `<x_collection><x>...</x><x>...</x></x_collection>`, restitué par
 * fast-xml-parser sous la forme `{ x_collection: { x: [...] } }`, en
 * `{ x_collection: [...] }`, pour matcher `Array<...>` des types TS.
 *
 * - Le nom de l'élément n'est pas toujours le préfixe de la collection (ex.
 *   `recommandation_auditeur_collection > recommandation_scenario`).
 * - Les éléments vides (`xsi:nil="true"`) ne portent aucune donnée : retirés.
 * - Une collection vide (`""`) devient `[]`.
 */
function normalizeCollection(value: unknown): unknown[] {
	if (!isPlainObject(value)) return [];
	return Object.entries(value)
		.flatMap(([tagName, items]) => normalize(items, tagName))
		.filter((item) => item !== null);
}

export const parser: XMLParser = new XMLParser({
	ignoreAttributes: true,
	ignoreDeclaration: true,
	// `<?xml-stylesheet ...?>` & co : sans ce garde, l'instruction de
	// traitement apparaît comme une clé de premier niveau, concurrente de la
	// racine `<dpe>`/`<audit>`.
	ignorePiTags: true,
	// Décode les références de caractères (ex. `&#xE9;` -> `é`), très
	// fréquentes dans le XML ADEME. Passer un objet à `processEntities` lève la
	// limite par défaut de 1000 entités par document, dépassée sur le corpus
	// réel.
	htmlEntities: true,
	processEntities: { enabled: true },
	trimValues: true,
	// Empêche fast-xml-parser de convertir la valeur des tags typés
	// (`isRawTag`) en number. Sans ça, "2.0" (ex. enum_version_id) devient le
	// number 2 puis, une fois restauré en string, "2" — perte irréversible du
	// zéro final (idem pour une référence purement numérique). Retourner
	// `undefined` fait ressortir la chaîne brute (non parsée) ; retourner `val`
	// inchangé laisse le comportement par défaut (number/boolean
	// auto-détecté) pour tous les autres tags.
	tagValueProcessor: (tagName, val) => {
		if (isRawTag(tagName)) return undefined;

		// Zéro négatif : "-0" n'est pas converti par fast-xml-parser, et "-0.0"
		// donnerait le number -0.
		if (/^-0+(\.0+)?$/.test(val)) return 0;

		// fast-xml-parser (strnum) refuse de convertir une chaîne décimale en
		// number si la conversion ne "round-trip" pas au bit près (ex.
		// "34.041834738949589" -> 34.04183473894959 -> "34.04183473894959" !=
		// original). Constaté uniquement sur les sorties calculées du moteur
		// 3CL (précision native IEEE-754 double, 16-17 chiffres significatifs)
		// -- jamais sur un identifiant (déjà couvert plus haut, et sans point
		// décimal). On force la conversion nous-mêmes dans ce cas précis.
		if (/^-?\d+\.\d+$/.test(val)) {
			const n = Number(val);
			if (Number.isFinite(n)) return n;
		}
		return val;
	},
	// Convention XSD constante du projet : <x_collection><x>...</x><x>...</x></x_collection>
	isArray: (tagName, jPath) => jPath.endsWith(`_collection.${tagName}`),
});
