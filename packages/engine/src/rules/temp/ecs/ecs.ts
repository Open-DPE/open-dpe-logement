import * as models from "@open-dpe-logement/schemas";
import { type Context } from "../../core.js";

type Props = { context: Context };

function nadeq(props: Props): number {
	const { context } = props;
	const logements = context.situation.batiment.logements;
	const nmax = context.get("ecs . nmax");

	return nmax < 1.75
		? nmax * logements
		: logements * (1.75 + 0.3 * (nmax - 1.75));
}

function nmax(props: Props): number {
	const { context } = props;
	const type_batiment = context.situation.batiment.type;
	const logements = context.situation.batiment.logements;
	const sh = context.get("batiment . surface thermique");

	const shmoy = sh / logements;

	switch (type_batiment) {
		case models.batiment.TypeBatiment.enum.maison:
			if (shmoy < 30) return 1;
			if (shmoy < 70) return 1.75 - 0.01875 * (70 - shmoy);
			return 0.025 * shmoy;

		case models.batiment.TypeBatiment.enum.immeuble:
			if (shmoy < 10) return 1;
			if (shmoy < 50) return 1.75 - 0.01875 * (50 - shmoy);
			return 0.035 * shmoy;
	}
}

export default {
	"ecs . nmax": nmax,
	"ecs . nadeq": nadeq,
};
