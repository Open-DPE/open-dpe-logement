import { refroidissement } from "@open-dpe-logement/schemas";
import type { Context, Climatisation } from "../context.js";
import { mapReferenceGenerateur } from "../generateur/generateurs.refroidissement.js";

type Input = { value: Climatisation; ctx: Context };

export const mapSysteme = ({
	value,
	ctx,
}: Input): refroidissement.systeme.SystemeSchema => ({
	reference: mapReferenceGenerateur({ value, ctx }),
	reference_generateur: mapReferenceGenerateur({ value, ctx }),
	description: "Système principal",
});
