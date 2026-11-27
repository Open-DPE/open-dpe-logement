import { useParams, useRouteLoaderData } from "react-router";
import {
	SIMULATION_ROUTE_ID,
	type SimulationLoaderData,
} from "@/loaders/simulation";
import { findSimulation } from "@/models/user";
import { useUser } from "./use-user";

/**
 * Simulation courante (store) et diagnostic de sa situation initiale (loader).
 * À utiliser sous la route `/simulations/:numero`. `simulation` est
 * `undefined` si elle a été supprimée entre-temps (autre onglet, action).
 */
export function useSimulation() {
	const { numero = "" } = useParams();
	const user = useUser();
	const loaderData = useRouteLoaderData(SIMULATION_ROUTE_ID) as
		| SimulationLoaderData
		| undefined;

	if (!loaderData) {
		throw new Error("useSimulation doit être utilisé sous la route simulation");
	}

	return {
		simulation: findSimulation(user, numero),
		diagnostic: loaderData.diagnostic,
	};
}
