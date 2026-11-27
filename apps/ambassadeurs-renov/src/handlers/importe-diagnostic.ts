import { createSimulation } from "@/models/simulation";
import { addSimulation, findSimulation } from "@/models/user";
import { DiagnosticError, fetchDiagnostic } from "@/services/fetch-diagnostic";
import { calcule } from "@/services/simulation";
import { $user, updateUser } from "@/stores/user";

type Result =
	| { success: true; identifiant: string; message: string }
	| { success: false; message: string };

/**
 * Crée une simulation à partir d'un DPE de l'observatoire. Si elle existe
 * déjà, elle est conservée telle quelle.
 *
 * Le diagnostic est récupéré, validé et calculé avant la création : une
 * simulation n'est enregistrée que si son DPE est exploitable.
 */
export async function importeDiagnostic(numero: string): Promise<Result> {
	const identifiant = numero.trim().toUpperCase();

	if (findSimulation($user.get(), identifiant)) {
		return { success: true, identifiant, message: "Simulation existante." };
	}

	try {
		const diagnostic = await fetchDiagnostic(identifiant);
		// Calcul de contrôle : une erreur du moteur est signalée dès l'import.
		calcule(diagnostic).evalue("diagnostic . etiquette energie");
		updateUser((user) =>
			addSimulation(user, createSimulation(identifiant, diagnostic)),
		);
		return { success: true, identifiant, message: "Simulation créée." };
	} catch (error) {
		if (error instanceof DiagnosticError) {
			return { success: false, message: error.message };
		}
		console.error(error);
		return {
			success: false,
			message: "Une erreur est survenue lors du calcul de ce DPE.",
		};
	}
}
