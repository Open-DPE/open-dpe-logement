import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import type { ParMois, Sollicitations } from "../../types.js";
import tables from "../../tables/index.js";

import { CodeDepartement } from "@open-dpe-logement/schemas/batiment";
import { ZoneClimatique } from "@open-dpe-logement/schemas/common";

const climat = defineRule({
	titre: "Données climatiques calculées",
	evaluate: ({
		get,
	}: Context): {
		zone_climatique: ZoneClimatique;
		tbase: number;
		sollicitations: ParMois<Sollicitations>;
	} => ({
		zone_climatique: get("climat . zone climatique"),
		tbase: get("climat . tbase"),
		sollicitations: get("climat . sollicitations"),
	}),
});

const zone_climatique = defineRule({
	titre: "Zone climatique",
	source: { texte: "3CL-DPE 2021", sections: ["§18.1"] },
	evaluate: ({ situation }: Context): ZoneClimatique => {
		switch (situation.batiment.adresse.code_departement) {
			case CodeDepartement["02"]:
			case CodeDepartement["14"]:
			case CodeDepartement["27"]:
			case CodeDepartement["28"]:
			case CodeDepartement["59"]:
			case CodeDepartement["60"]:
			case CodeDepartement["61"]:
			case CodeDepartement["62"]:
			case CodeDepartement["75"]:
			case CodeDepartement["76"]:
			case CodeDepartement["77"]:
			case CodeDepartement["78"]:
			case CodeDepartement["80"]:
			case CodeDepartement["91"]:
			case CodeDepartement["92"]:
			case CodeDepartement["93"]:
			case CodeDepartement["94"]:
			case CodeDepartement["95"]:
				return ZoneClimatique.H1a;
			case CodeDepartement["08"]:
			case CodeDepartement["10"]:
			case CodeDepartement["45"]:
			case CodeDepartement["51"]:
			case CodeDepartement["52"]:
			case CodeDepartement["54"]:
			case CodeDepartement["55"]:
			case CodeDepartement["57"]:
			case CodeDepartement["58"]:
			case CodeDepartement["67"]:
			case CodeDepartement["68"]:
			case CodeDepartement["70"]:
			case CodeDepartement["88"]:
			case CodeDepartement["89"]:
			case CodeDepartement["90"]:
				return ZoneClimatique.H1b;
			case CodeDepartement["01"]:
			case CodeDepartement["03"]:
			case CodeDepartement["05"]:
			case CodeDepartement["15"]:
			case CodeDepartement["19"]:
			case CodeDepartement["21"]:
			case CodeDepartement["23"]:
			case CodeDepartement["25"]:
			case CodeDepartement["38"]:
			case CodeDepartement["39"]:
			case CodeDepartement["42"]:
			case CodeDepartement["43"]:
			case CodeDepartement["63"]:
			case CodeDepartement["69"]:
			case CodeDepartement["71"]:
			case CodeDepartement["73"]:
			case CodeDepartement["74"]:
			case CodeDepartement["87"]:
				return ZoneClimatique.H1c;
			case CodeDepartement["22"]:
			case CodeDepartement["29"]:
			case CodeDepartement["35"]:
			case CodeDepartement["50"]:
			case CodeDepartement["56"]:
				return ZoneClimatique.H2a;
			case CodeDepartement["16"]:
			case CodeDepartement["17"]:
			case CodeDepartement["18"]:
			case CodeDepartement["36"]:
			case CodeDepartement["37"]:
			case CodeDepartement["41"]:
			case CodeDepartement["44"]:
			case CodeDepartement["49"]:
			case CodeDepartement["53"]:
			case CodeDepartement["72"]:
			case CodeDepartement["79"]:
			case CodeDepartement["85"]:
			case CodeDepartement["86"]:
				return ZoneClimatique.H2b;
			case CodeDepartement["09"]:
			case CodeDepartement["12"]:
			case CodeDepartement["24"]:
			case CodeDepartement["31"]:
			case CodeDepartement["32"]:
			case CodeDepartement["33"]:
			case CodeDepartement["40"]:
			case CodeDepartement["46"]:
			case CodeDepartement["47"]:
			case CodeDepartement["64"]:
			case CodeDepartement["65"]:
			case CodeDepartement["81"]:
			case CodeDepartement["82"]:
				return ZoneClimatique.H2c;
			case CodeDepartement["04"]:
			case CodeDepartement["07"]:
			case CodeDepartement["26"]:
			case CodeDepartement["48"]:
			case CodeDepartement["84"]:
				return ZoneClimatique.H2d;
			case CodeDepartement["06"]:
			case CodeDepartement["11"]:
			case CodeDepartement["13"]:
			case CodeDepartement["2A"]:
			case CodeDepartement["2B"]:
			case CodeDepartement["30"]:
			case CodeDepartement["34"]:
			case CodeDepartement["66"]:
			case CodeDepartement["83"]:
				return ZoneClimatique.H3;
		}
	},
});

const tbase = defineRule({
	titre: "Température extérieure de base",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§18.1"] },
	evaluate: (ctx: Context): number => {
		const { altitude } = ctx.situation.batiment;
		switch (ctx.get("climat . zone climatique")) {
			case ZoneClimatique.H1a:
			case ZoneClimatique.H1b:
			case ZoneClimatique.H1c: {
				if (altitude < 400) return -9.5;
				if (altitude < 800) return -11.5;
				return -13.5;
			}
			case ZoneClimatique.H2a:
			case ZoneClimatique.H2b:
			case ZoneClimatique.H2c:
			case ZoneClimatique.H2d: {
				if (altitude < 400) return -6.5;
				if (altitude < 800) return -8.5;
				return -10.5;
			}
			case ZoneClimatique.H3: {
				if (altitude < 400) return -3.5;
				if (altitude < 800) return -5.5;
				return -7.5;
			}
		}
	},
});

const sollicitations = defineRule({
	titre: "Sollicitations climatiques",
	note: "La présence majoritaire de matériaux anciens est saisie pour prendre en compte les murs non déperditifs",
	source: { texte: "3CL-DPE 2021", sections: ["§18.2"] },
	evaluate: ({ get, situation }: Context): ParMois<Sollicitations> =>
		tables["climat . sollicitations"].get({
			zone_climatique: get("climat . zone climatique"),
			materiaux_anciens: situation.batiment.materiaux_anciens,
			altitude: situation.batiment.altitude,
			inertie: get("enveloppe . inertie"),
		}),
});

export default {
	climat,
	"climat . zone climatique": zone_climatique,
	"climat . tbase": tbase,
	"climat . sollicitations": sollicitations,
};
