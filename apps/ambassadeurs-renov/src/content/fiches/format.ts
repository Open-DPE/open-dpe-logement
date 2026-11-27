/** Formatage des chiffres affichés dans les blocs « Dans ce logement ». */

/** Part en pourcentage entier, 0 si le total est nul. */
export const pourcent = (part: number, total: number): number =>
	total > 0 ? Math.round((part / total) * 100) : 0;

/** Entier arrondi, séparateur de milliers français. */
export const arrondi = (value: number): string =>
	Math.round(value).toLocaleString("fr-FR");

/** Nombre à `decimales` chiffres après la virgule au plus. */
export const decimal = (value: number, decimales = 2): string =>
	value.toLocaleString("fr-FR", { maximumFractionDigits: decimales });
