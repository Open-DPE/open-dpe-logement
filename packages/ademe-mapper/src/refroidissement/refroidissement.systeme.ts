import { type SystemeDto } from "@open-dpe-logement/schemas/refroidissement/systeme";
import type { Context, Climatisation } from "../context.js";
import { mapReferenceGenerateur } from "../generateur/generateur.refroidissement.js";

type Input = { value: Climatisation; ctx: Context };

export const mapSysteme = ({ value, ctx }: Input): SystemeDto => ({
	reference: mapReferenceGenerateur({ value, ctx }),
	reference_generateur: mapReferenceGenerateur({ value, ctx }),
	description: "Système principal",
});
