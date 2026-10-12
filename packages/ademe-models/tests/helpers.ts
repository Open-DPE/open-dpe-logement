/**
 * Libellé de test d'une fixture non typée (`ademe-fixtures` expose des
 * `unknown`) : lit la propriété racine `key` (`numero_dpe`, `numero_audit`)
 * sans présumer de la validité de la fixture.
 */
export function label(fixture: unknown, key: "numero_dpe" | "numero_audit"): string {
	if (typeof fixture === "object" && fixture !== null && key in fixture) {
		const value = (fixture as Record<string, unknown>)[key];
		if (typeof value === "string") return value;
	}
	return `<${key} absent>`;
}
