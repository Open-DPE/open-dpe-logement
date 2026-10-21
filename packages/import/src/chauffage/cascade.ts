import { chauffage } from "@open-dpe-logement/models";
import type { Input, InstallationChauffage } from "./types.js";
import { createId, resolveId } from "../common.js";
import { supportsGenerateur } from "./common.js";

type Props = {
	input: Input;
	installation: InstallationChauffage;
};

export function mapCascade(props: Props): chauffage.cascade.Cascade | null {
	const generateurs = mapGenerateurs(props);
	return generateurs.length > 1
		? {
				id: mapID(),
				description: mapDescription(),
				priorite: mapPriorite(props),
				generateurs,
			}
		: null;
}

function mapID(): chauffage.cascade.Cascade["id"] {
	return createId();
}

function mapDescription(): chauffage.cascade.Cascade["description"] {
	return "Cascade reconstituée";
}

function mapPriorite(props: Props): chauffage.cascade.Cascade["priorite"] {
	return (
		props.installation.generateur_chauffage_collection.some(
			(g) => g.donnee_entree.priorite_generateur_cascade === 1,
		) &&
		props.installation.generateur_chauffage_collection.some(
			(g) => g.donnee_entree.priorite_generateur_cascade === 2,
		)
	);
}

function mapGenerateurs(
	props: Props,
): chauffage.cascade.Cascade["generateurs"] {
	return props.installation.generateur_chauffage_collection
		.filter((g) => {
			const enum_type_generateur_ch_id =
				g.donnee_entree.enum_type_generateur_ch_id;
			if (
				!supportsGenerateur(enum_type_generateur_ch_id) ||
				g.donnee_entree.priorite_generateur_cascade
			)
				return false;

			switch (enum_type_generateur_ch_id) {
				case "48":
				case "49":
				case "53":
				case "54":
				case "55":
				case "56":
				case "57":
				case "58":
				case "59":
				case "60":
				case "61":
				case "62":
				case "63":
				case "64":
				case "65":
				case "66":
				case "67":
				case "68":
				case "69":
				case "70":
				case "71":
				case "72":
				case "73":
				case "74":
				case "75":
				case "76":
				case "77":
				case "78":
				case "79":
				case "80":
				case "81":
				case "82":
				case "83":
				case "84":
				case "85":
				case "86":
				case "87":
				case "88":
				case "89":
				case "90":
				case "91":
				case "92":
				case "93":
				case "94":
				case "95":
				case "96":
				case "97":
				case "106":
				case "109":
				case "110":
				case "111":
				case "119":
				case "120":
				case "121":
				case "122":
				case "123":
				case "124":
				case "125":
				case "126":
				case "127":
				case "128":
				case "129":
				case "130":
				case "131":
				case "132":
				case "133":
				case "134":
				case "135":
				case "136":
				case "137":
				case "138":
				case "139":
				case "140":
				case "141":
				case "145":
				case "146":
				case "147":
				case "162":
				case "163":
				case "164":
				case "165":
				case "166":
				case "167":
				case "168":
				case "169":
				case "170":
				case "171":
					return true;

				default:
					return false;
			}
		})
		.map((g) => resolveId(g.donnee_entree.reference));
}
