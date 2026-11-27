import type { Context } from "../context.js";
import { mapCascade } from "./chauffage.cascade.js";
import { mapEmetteur } from "./chauffage.emetteur.js";
import { mapInstallations } from "./chauffage.installation.js";

import { type ChauffageDto } from "@open-dpe-logement/schemas/chauffage";

export const mapChauffage = (ctx: Context): ChauffageDto => ({
	emetteurs: ctx
		.installation_chauffage_collection()
		.flatMap((installation) =>
			ctx
				.emetteur_chauffage_collection(installation)
				.map((value) => mapEmetteur({ value, ctx: { ...ctx, installation } })),
		)
		.filter((item) => null !== item),

	cascades: ctx
		.installation_chauffage_collection()
		.map((value) => mapCascade({ value, ctx }))
		.filter((item) => null !== item),

	installations: ctx
		.installation_chauffage_collection()
		.flatMap((value) => mapInstallations({ value, ctx })),
});
