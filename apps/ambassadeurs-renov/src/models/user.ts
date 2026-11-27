import { z } from "zod";
import {
	type Simulation,
	SimulationSchema,
	mergeSimulation,
} from "./simulation";

/**
 * Données persistées de l'utilisateur. Le format est versionné : une donnée
 * d'une autre version (dont l'ancien store, non versionné) est remise à zéro.
 */
export type User = {
	readonly version: 1;
	readonly simulations: readonly Simulation[];
};

export const UserSchema = z.object({
	version: z.literal(1),
	simulations: z.array(SimulationSchema),
});

export const DEFAULT_USER: User = { version: 1, simulations: [] };

/**
 * Lit le store sérialisé. Les simulations non conformes sont écartées une à
 * une ; null si la donnée est illisible ou d'une autre version.
 */
export const decodeUser = (value: string): User | null => {
	try {
		const data: unknown = JSON.parse(value);
		const result = z
			.object({ version: z.literal(1), simulations: z.array(z.unknown()) })
			.safeParse(data);
		if (!result.success) return null;
		const simulations = result.data.simulations.flatMap((s) => {
			const simulation = SimulationSchema.safeParse(s);
			return simulation.success ? [simulation.data] : [];
		});
		return { version: 1, simulations };
	} catch {
		return null;
	}
};

export const findSimulation = (
	user: User,
	identifiant: string,
): Simulation | undefined =>
	user.simulations.find((s) => s.identifiant === identifiant);

/** Ajoute la simulation, sauf si son identifiant existe déjà. */
export const addSimulation = (user: User, simulation: Simulation): User =>
	findSimulation(user, simulation.identifiant)
		? user
		: { ...user, simulations: [...user.simulations, simulation] };

export const removeSimulation = (user: User, identifiant: string): User => ({
	...user,
	simulations: user.simulations.filter((s) => s.identifiant !== identifiant),
});

export const updateSimulation = (
	user: User,
	identifiant: string,
	update: (simulation: Simulation) => Simulation,
): User => ({
	...user,
	simulations: user.simulations.map((s) =>
		s.identifiant === identifiant ? update(s) : s,
	),
});

/**
 * Importe une simulation partagée : fusionnée avec la simulation de même
 * identifiant si elle existe, ajoutée sinon.
 */
export const importSimulation = (user: User, simulation: Simulation): User =>
	findSimulation(user, simulation.identifiant)
		? updateSimulation(user, simulation.identifiant, (s) =>
				mergeSimulation(s, simulation),
			)
		: // Fusion dans une simulation vide : identifiants des scénarios
			// régénérés (donnée non fiable), noms dédoublonnés
			addSimulation(user, mergeSimulation({ ...simulation, scenarios: [] }, simulation));
