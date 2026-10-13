import { ecs } from "@open-dpe-logement/models";
import type { Input } from "./types.js";
import * as generateur from "./generateur.js";
import * as installation from "./installation.js";

export { generateur, installation };

export function mapEcs(props: Input): ecs.Ecs {
	return {
		installations: props.logement.installation_ecs_collection.map((i) =>
			installation.mapInstallation({ input: props, installation: i }),
		),
		generateurs: props.logement.installation_ecs_collection.flatMap((i) =>
			i.generateur_ecs_collection.map((g) =>
				generateur.mapGenerateur({
					input: props,
					installation: i,
					generateur: g,
				}),
			),
		),
	};
}
