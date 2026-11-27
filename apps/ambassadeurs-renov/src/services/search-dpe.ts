export type DPE = {
	numero_dpe: string;
	date_etablissement_dpe: string;
	type_batiment: string;
	adresse_complete_brut: string;
	adresse_ban?: string;
	/** Étiquettes déclarées par le diagnostiqueur (A à G). */
	etiquette_dpe?: string;
	etiquette_ges?: string;
};

/**
 * @see https://data.ademe.fr/datasets/dpe03existant/api-doc
 */
export async function searchDPE(adresse: string): Promise<{
	total: number;
	results: Array<DPE>;
}> {
	const params = new URLSearchParams({
		q: adresse,
		// DPE v1 et v1.1 exclus : non pris en charge (méthode 3CL-DPE 2021 seule)
		qs: "version_dpe:>=2",
		select:
			"numero_dpe,date_etablissement_dpe,type_batiment,adresse_ban,adresse_complete_brut,etiquette_dpe,etiquette_ges",
	});
	const url = `https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant/lines/?${params.toString()}`;
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), 5000);
	let response;

	try {
		response = await fetch(url, { signal: controller.signal });
	} finally {
		clearTimeout(timeout);
	}

	if (!response.ok) {
		throw new Error(`Error fetching data: ${response.statusText}`);
	}

	return response.json();
}
