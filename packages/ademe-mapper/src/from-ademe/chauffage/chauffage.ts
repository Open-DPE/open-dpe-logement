import { chauffage } from "@open-dpe-logement/models";
import type { Input } from "./types.js";
import * as emetteur from "./emetteur.js";
import * as generateur from "./generateur.js";
import * as installation from "./installation.js";
import * as cascade from "./cascade.js";

export { emetteur, generateur, installation, cascade };

export function mapChauffage(props: Input): chauffage.Chauffage {
	return {
		emetteurs: props.logement.installation_chauffage_collection
			.flatMap((i) =>
				i.emetteur_chauffage_collection.map((e) =>
					emetteur.mapEmetteur({
						input: props,
						installation: i,
						emetteur: e,
					}),
				),
			)
			.filter((e) => null !== e),
		generateurs: props.logement.installation_chauffage_collection
			.flatMap((i) =>
				i.generateur_chauffage_collection.map((g) =>
					generateur.mapGenerateur({
						input: props,
						installation: i,
						generateur: g,
					}),
				),
			)
			.filter((e) => null !== e),
		cascades: props.logement.installation_chauffage_collection
			.map((inst) => cascade.mapCascade({ input: props, installation: inst }))
			.filter((c) => null !== c),
		installations: props.logement.installation_chauffage_collection.map((i) =>
			installation.mapInstallation({ input: props, installation: i }),
		),
	};
}
