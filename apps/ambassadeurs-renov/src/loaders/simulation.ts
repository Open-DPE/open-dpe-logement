import type { Diagnostic } from "@open-dpe-logement/client";
import {
	type LoaderFunctionArgs,
	type ShouldRevalidateFunction,
	data,
} from "react-router";
import { findSimulation } from "@/models/user";
import { fetchDiagnostic } from "@/services/fetch-diagnostic";
import { $user } from "@/stores/user";

/** Identifiant de la route, pour `useRouteLoaderData`. */
export const SIMULATION_ROUTE_ID = "simulation";

export type SimulationLoaderData = { diagnostic: Diagnostic };

/**
 * Charge le diagnostic de la situation initiale d'une simulation. La
 * simulation elle-même est lue dans le store, qui reste la source de vérité
 * des scénarios (renommés, ajoutés...) sans recharger le diagnostic.
 *
 * Lève une réponse 404 si la simulation n'existe pas, une `DiagnosticError`
 * si le DPE ne peut pas être récupéré.
 */
export async function simulationLoader({
	params,
}: LoaderFunctionArgs): Promise<SimulationLoaderData> {
	const numero = params.numero ?? "";
	if (!findSimulation($user.get(), numero)) {
		throw data("Simulation introuvable", { status: 404 });
	}
	return { diagnostic: await fetchDiagnostic(numero) };
}

/**
 * Le diagnostic ne change pas au sein d'une simulation : rechargé seulement
 * quand on change de simulation.
 */
export const shouldRevalidateSimulation: ShouldRevalidateFunction = ({
	currentParams,
	nextParams,
	defaultShouldRevalidate,
}) =>
	currentParams.numero !== nextParams.numero ? defaultShouldRevalidate : false;
