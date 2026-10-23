import { type Context } from "../../core.js";
import { type NonApplicable, enveloppe } from "../common.js";
import {
	estApplicable,
	moyenne,
	valeurForfaitaire,
} from "../../mecanisms/index.js";

export function b(
	context: Context,
	props: {
		mitoyennete: enveloppe.common.Mitoyennete;
		bver: number | NonApplicable;
		localNonChauffe:
			enveloppe.localNonChauffe.LocalNonChauffeAutre | NonApplicable;
	},
): number {
	const { mitoyennete, bver, localNonChauffe } = props;

	if (estApplicable(bver)) return bver;

	if (estApplicable(localNonChauffe))
		return context.get("enveloppe . local non chauffe . b", localNonChauffe);

	switch (mitoyennete) {
		case enveloppe.common.Mitoyennete.enum.local_non_residentiel:
			return 0.2;
		case enveloppe.common.Mitoyennete.enum.local_non_accessible:
			return 0.95;
		case enveloppe.common.Mitoyennete.enum.local_residentiel:
			return 0;
		default:
			return 1;
	}
}

export function bver(
	context: Context,
	props: {
		ets: enveloppe.localNonChauffe.EspaceTamponSolarise;
		isolation: boolean;
	},
): number {
	return moyenne(
		...context
			.get("enveloppe . espace tampon solarise . orientations", props.ets)
			.map((orientation) =>
				valeurForfaitaire({
					ctx: context,
					table: "enveloppe . bver",
					valeur: "bver",
					criteres: {
						zone_climatique: context.get("climat . zone climatique"),
						orientation: orientation,
						isolation_paroi: props.isolation,
					},
				}),
			),
	);
}
