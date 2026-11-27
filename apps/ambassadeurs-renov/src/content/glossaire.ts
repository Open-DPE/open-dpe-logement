/**
 * Glossaire des termes techniques, affichés au clic dans les fiches
 * (composant `Terme`). Une définition tient en une ou deux phrases.
 */
export type Definition = {
	terme: string;
	definition: string;
};

export const GLOSSAIRE = {
	deperditions: {
		terme: "Déperditions",
		definition:
			"Pertes de chaleur du logement vers l'extérieur, à travers les parois et par l'air renouvelé.",
	},
	"w-k": {
		terme: "W/K (watt par kelvin)",
		definition:
			"Puissance perdue, en watts, pour 1 °C d'écart entre l'intérieur et l'extérieur. Un écart de 1 K est égal à un écart de 1 °C.",
	},
	"pont-thermique": {
		terme: "Pont thermique",
		definition:
			"Zone où l'isolation est interrompue ou affaiblie : jonction mur / plancher, tableau de fenêtre, fixation… La chaleur s'y échappe plus vite et la paroi y est plus froide.",
	},
	"etancheite-air": {
		terme: "Étanchéité à l'air",
		definition:
			"Capacité de l'enveloppe à empêcher l'air de passer là où il ne devrait pas : autour des menuiseries, par les gaines électriques, les trappes…",
	},
	"renouvellement-air": {
		terme: "Renouvellement d'air",
		definition:
			"Remplacement de l'air intérieur par de l'air extérieur, par la ventilation et par les fuites. Cet air froid doit être réchauffé : c'est une déperdition.",
	},
	menuiseries: {
		terme: "Menuiseries",
		definition:
			"Fenêtres, portes-fenêtres et portes donnant sur l'extérieur ou sur un local non chauffé.",
	},
	u: {
		terme: "U (coefficient de transmission thermique)",
		definition:
			"Puissance perdue par m² de paroi pour 1 °C d'écart, en W/(m².K). Plus U est faible, plus la paroi isole.",
	},
	r: {
		terme: "R (résistance thermique)",
		definition:
			"Capacité d'un matériau à freiner le passage de la chaleur, en m².K/W. R = e / λ : épaisseur divisée par la conductivité.",
	},
	lambda: {
		terme: "λ (conductivité thermique)",
		definition:
			"Aptitude d'un matériau à conduire la chaleur, en W/(m.K). Plus λ est faible, plus le matériau est isolant.",
	},
	ubat: {
		terme: "Ubat",
		definition:
			"Performance moyenne de l'enveloppe, ponts thermiques compris, en W/(m².K). Plus il est faible, mieux le logement est isolé.",
	},
	ef: {
		terme: "Énergie finale (EF)",
		definition:
			"Énergie livrée au logement et facturée : électricité, gaz, fioul, bois…",
	},
	ep: {
		terme: "Énergie primaire (EP)",
		definition:
			"Énergie prélevée dans la nature pour produire l'énergie finale, pertes de production et de transport comprises. Dans le DPE, 1 kWh d'électricité vaut 1,9 kWh d'énergie primaire.",
	},
	"etiquette-energie": {
		terme: "Étiquette énergie",
		definition:
			"Classe de A à G du DPE. Depuis 2021, elle tient compte de l'énergie primaire consommée et des émissions de gaz à effet de serre : la plus mauvaise des deux est retenue.",
	},
	"etiquette-climat": {
		terme: "Étiquette climat",
		definition:
			"Classe de A à G selon les seules émissions de gaz à effet de serre, en kgCO₂ par m² et par an.",
	},
	passoire: {
		terme: "Passoire énergétique",
		definition:
			"Logement classé F ou G au DPE. Depuis 2025, un logement classé G ne peut plus être mis en location ; ce sera le cas des F en 2028 et des E en 2034.",
	},
	ges: {
		terme: "Gaz à effet de serre (GES)",
		definition:
			"Gaz qui retiennent la chaleur dans l'atmosphère, dont le CO₂ rejeté par la combustion du gaz, du fioul ou du charbon. Ils sont exprimés en kg équivalent CO₂.",
	},
	usages: {
		terme: "Les 5 usages",
		definition:
			"Postes de consommation pris en compte par le DPE : chauffage, eau chaude sanitaire, refroidissement, éclairage et auxiliaires (ventilateurs, pompes…).",
	},
	inertie: {
		terme: "Inertie thermique",
		definition:
			"Capacité des matériaux lourds (béton, pierre, terre) à stocker la chaleur et à la restituer lentement. Elle amortit les pics de chaleur en été.",
	},
	"confort-ete": {
		terme: "Confort d'été",
		definition:
			"Capacité du logement à rester frais en été sans climatisation. Il dépend des protections solaires, de l'inertie, de l'isolation de la toiture et de la ventilation.",
	},
	rendement: {
		terme: "Rendement (Rpn)",
		definition:
			"Part de l'énergie du combustible transformée en chaleur utile par une chaudière ou un poêle, à pleine charge. 90 % : 10 % de l'énergie est perdue.",
	},
	cop: {
		terme: "COP / SCOP",
		definition:
			"Coefficient de performance d'une pompe à chaleur : chaleur produite pour 1 kWh d'électricité. Le SCOP est sa moyenne sur une saison. Un SCOP de 3 donne 3 kWh de chaleur pour 1 kWh d'électricité.",
	},
	eer: {
		terme: "EER",
		definition:
			"Efficacité d'un climatiseur : froid produit pour 1 kWh d'électricité consommé. Plus il est élevé, moins le climatiseur consomme.",
	},
} as const satisfies Record<string, Definition>;

export type TermeId = keyof typeof GLOSSAIRE;
