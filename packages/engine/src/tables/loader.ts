import { type TableId, type Tables, REGISTRY, SCHEMAS } from "./schemas.js";
import { TableInvalideError } from "../errors.js";

type Source = () => Promise<unknown>;
type Schema = {
	safeParse(data: unknown): {
		success: boolean;
		data?: unknown;
		error?: unknown;
	};
};

/**
 * JSON générés par `scripts/generate.mjs` dans `data/`. Imports statiques :
 * les bundlers en font des fichiers séparés, chargés à la demande. Le type
 * des JSON (`unknown`) ne se propage pas aux déclarations publiées.
 */
const SOURCES: Record<TableId, Source> = {
	[REGISTRY["etiquette climat"]]: () =>
		import("./data/etiquette-climat.json", { with: { type: "json" } }),
	[REGISTRY["etiquette energie"]]: () =>
		import("./data/etiquette-energie.json", { with: { type: "json" } }),
	[REGISTRY["reseau"]]: () =>
		import("./data/reseau.json", { with: { type: "json" } }),
	[REGISTRY["climat . c1"]]: () =>
		import("./data/climat/climat.c1.json", { with: { type: "json" } }),
	[REGISTRY["climat . sollicitations"]]: () =>
		import("./data/climat/climat.sollicitations.json", {
			with: { type: "json" },
		}),
	[REGISTRY["climat . tbase"]]: () =>
		import("./data/climat/climat.tbase.json", { with: { type: "json" } }),
	[REGISTRY["chauffage . combustion"]]: () =>
		import("./data/chauffage/chauffage.combustion.json", {
			with: { type: "json" },
		}),
	[REGISTRY["chauffage . emission"]]: () =>
		import("./data/chauffage/chauffage.emission.json", {
			with: { type: "json" },
		}),
	[REGISTRY["chauffage . i0"]]: () =>
		import("./data/chauffage/chauffage.i0.json", { with: { type: "json" } }),
	[REGISTRY["chauffage . paux"]]: () =>
		import("./data/chauffage/chauffage.paux.json", { with: { type: "json" } }),
	[REGISTRY["chauffage . pn"]]: () =>
		import("./data/chauffage/chauffage.pn.json", { with: { type: "json" } }),
	[REGISTRY["chauffage . rd"]]: () =>
		import("./data/chauffage/chauffage.rd.json", { with: { type: "json" } }),
	[REGISTRY["chauffage . rg"]]: () =>
		import("./data/chauffage/chauffage.rg.json", { with: { type: "json" } }),
	[REGISTRY["chauffage . rr"]]: () =>
		import("./data/chauffage/chauffage.rr.json", { with: { type: "json" } }),
	[REGISTRY["chauffage . scop"]]: () =>
		import("./data/chauffage/chauffage.scop.json", { with: { type: "json" } }),
	[REGISTRY["chauffage . tfonc30"]]: () =>
		import("./data/chauffage/chauffage.tfonc30.json", {
			with: { type: "json" },
		}),
	[REGISTRY["ecs . combustion"]]: () =>
		import("./data/ecs/ecs.combustion.json", { with: { type: "json" } }),
	[REGISTRY["ecs . cop"]]: () =>
		import("./data/ecs/ecs.cop.json", { with: { type: "json" } }),
	[REGISTRY["ecs . cr"]]: () =>
		import("./data/ecs/ecs.cr.json", { with: { type: "json" } }),
	[REGISTRY["ecs . fecs"]]: () =>
		import("./data/ecs/ecs.fecs.json", { with: { type: "json" } }),
	[REGISTRY["ecs . paux"]]: () =>
		import("./data/ecs/ecs.paux.json", { with: { type: "json" } }),
	[REGISTRY["enveloppe . baie . deltar"]]: () =>
		import("./data/enveloppe/enveloppe.baie.deltar.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . baie . ujn"]]: () =>
		import("./data/enveloppe/enveloppe.baie.ujn.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . baie . sw"]]: () =>
		import("./data/enveloppe/enveloppe.baie.sw.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . baie . ug"]]: () =>
		import("./data/enveloppe/enveloppe.baie.ug.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . baie . uw"]]: () =>
		import("./data/enveloppe/enveloppe.baie.uw.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . bver"]]: () =>
		import("./data/enveloppe/enveloppe.bver.json", { with: { type: "json" } }),
	[REGISTRY["enveloppe . local non chauffe . b"]]: () =>
		import("./data/enveloppe/enveloppe.local-non-chauffe.b.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . local non chauffe . t"]]: () =>
		import("./data/enveloppe/enveloppe.local-non-chauffe.t.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . masque . fe1"]]: () =>
		import("./data/enveloppe/enveloppe.masque.fe1.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . masque . fe2"]]: () =>
		import("./data/enveloppe/enveloppe.masque.fe2.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . masque . omb"]]: () =>
		import("./data/enveloppe/enveloppe.masque.omb.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . mur . u"]]: () =>
		import("./data/enveloppe/enveloppe.mur.u.json", { with: { type: "json" } }),
	[REGISTRY["enveloppe . mur . u0"]]: () =>
		import("./data/enveloppe/enveloppe.mur.u0.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . plancher bas . u"]]: () =>
		import("./data/enveloppe/enveloppe.plancher-bas.u.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . plancher bas . u0"]]: () =>
		import("./data/enveloppe/enveloppe.plancher-bas.u0.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . plancher bas . ue"]]: () =>
		import("./data/enveloppe/enveloppe.plancher-bas.ue.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . plancher haut . u"]]: () =>
		import("./data/enveloppe/enveloppe.plancher-haut.u.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . plancher haut . u0"]]: () =>
		import("./data/enveloppe/enveloppe.plancher-haut.u0.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . pont thermique . kpt"]]: () =>
		import("./data/enveloppe/enveloppe.pont-thermique.kpt.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . porte . u"]]: () =>
		import("./data/enveloppe/enveloppe.porte.u.json", {
			with: { type: "json" },
		}),
	[REGISTRY["enveloppe . q4pa conv"]]: () =>
		import("./data/enveloppe/enveloppe.q4paconv.json", {
			with: { type: "json" },
		}),
	[REGISTRY["production . epv"]]: () =>
		import("./data/production/production.epv.json", { with: { type: "json" } }),
	[REGISTRY["production . kpv"]]: () =>
		import("./data/production/production.kpv.json", { with: { type: "json" } }),
	[REGISTRY["ventilation . debits"]]: () =>
		import("./data/ventilation/ventilation.debits.json", {
			with: { type: "json" },
		}),
	[REGISTRY["ventilation . pvent"]]: () =>
		import("./data/ventilation/ventilation.pvent.json", {
			with: { type: "json" },
		}),
	[REGISTRY["ventilation . pvent moy"]]: () =>
		import("./data/ventilation/ventilation.pvent_moy.json", {
			with: { type: "json" },
		}),
};

/**
 * Chargeur à usage unique : chaque table est importée puis validée par son
 * schéma une seule fois, quel que soit le nombre d'appels, y compris
 * concurrents. Un échec n'est pas mémorisé : un nouvel appel relance le
 * chargement.
 */
export function createLoader<T>(
	sources: Readonly<Record<string, Source>>,
	schemas: Readonly<Record<string, Schema>>,
): () => Promise<T> {
	let pending: Promise<T> | null = null;

	async function load(): Promise<T> {
		const entries = await Promise.all(
			Object.entries(sources).map(async ([id, source]) => {
				const schema = schemas[id];
				if (!schema) throw new Error(`[tables] Schéma absent : "${id}"`);
				const module = (await source()) as { default: unknown };
				const result = schema.safeParse(module.default);
				if (!result.success) throw new TableInvalideError(id, result.error);
				return [id, Object.freeze(result.data)] as const;
			}),
		);
		return Object.freeze(Object.fromEntries(entries)) as T;
	}

	return () => {
		pending ??= load().catch((error: unknown) => {
			pending = null;
			throw error;
		});
		return pending;
	};
}

/** Charge et valide l'ensemble des tables de valeurs forfaitaires (singleton). */
export const load: () => Promise<Tables> = createLoader<Tables>(
	SOURCES,
	SCHEMAS,
);
