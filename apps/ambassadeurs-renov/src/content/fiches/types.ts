import type { Context } from "@open-dpe-logement/client";
import type { ComponentType, ReactNode } from "react";

/**
 * Fiche pédagogique d'une carte du DPE, au format « fiche mémo » :
 * l'essentiel, un schéma, les chiffres du logement affiché, une notion à
 * retenir et un conseil de chantier.
 *
 * Contenu rédigé pour Ambassadeur Rénov' à partir des fiches mémo FEEBAT
 * (reformulé, schémas redessinés) : les sources sont citées dans `sources`.
 */
export type Fiche = {
	titre: string;
	/** L'essentiel, en 100 mots au plus. */
	essentiel: ReactNode;
	schema?: {
		Composant: ComponentType;
		/** Légende des repères numérotés du schéma, dans l'ordre. */
		legende: readonly ReactNode[];
	};
	/** « Dans ce logement » : lecture des résultats du logement affiché. */
	contexte?: ComponentType<{ engine: Context }>;
	aRetenir: { titre: string; contenu: ReactNode };
	/** « Sur le chantier » : conseil de métier. */
	chantier?: ReactNode;
	/** Fiches mémo FEEBAT dont le contenu est inspiré. */
	sources: readonly string[];
};
