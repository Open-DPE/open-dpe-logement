import { chauffage } from "@open-dpe-logement/models";
import type { Input } from "./types.js";
import { mapEmetteur } from "./emetteur.js";
import { mapGenerateur } from "./generateur.js";
import { mapInstallation } from "./installation.js";
import { mapInstallationSdb } from "./installation.sdb.js";
import { mapCascade } from "./cascade.js";

export function mapChauffage(input: Input): chauffage.Chauffage {
	return {
		emetteurs: input.logement.installation_chauffage_collection
			.flatMap((installation) =>
				installation.emetteur_chauffage_collection.map((emetteur) =>
					mapEmetteur({ input, installation, emetteur }),
				),
			)
			.filter((e) => null !== e),

		generateurs: input.logement.installation_chauffage_collection
			.flatMap((installation, installation_index) =>
				installation.generateur_chauffage_collection.map(
					(generateur, generateur_index) =>
						mapGenerateur({
							input,
							installation,
							generateur,
							path: [
								"logement",
								"installation_chauffage_collection",
								installation_index,
								"generateur_chauffage_collection",
								generateur_index,
							],
						}),
				),
			)
			.filter((e) => null !== e),

		cascades: input.logement.installation_chauffage_collection
			.map((installation) => mapCascade({ input, installation }))
			.filter((c) => null !== c),

		installations: [
			...input.logement.installation_chauffage_collection.map((installation) =>
				mapInstallation({ input, installation }),
			),
			...input.logement.installation_chauffage_collection.map((installation) =>
				mapInstallationSdb({ input, installation }),
			),
		].filter((i) => null !== i),
	};
}
