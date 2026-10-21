import { ecs } from "@open-dpe-logement/schemas";
import type { Input } from "./types.js";
import { mapGenerateur } from "./generateur.js";
import { mapInstallation } from "./installation.js";

export function mapEcs(props: Input): ecs.Ecs {
	return {
		installations: props.logement.installation_ecs_collection.map(
			(installation) => mapInstallation({ input: props, installation }),
		),
		generateurs: props.logement.installation_ecs_collection.flatMap(
			(installation, installation_index) =>
				installation.generateur_ecs_collection.map(
					(generateur, generateur_index) =>
						mapGenerateur({
							input: props,
							installation,
							generateur,
							path: [
								"logement",
								"installation_ecs_collection",
								installation_index,
								"generateur_ecs_collection",
								generateur_index,
							],
						}),
				),
		),
	};
}
