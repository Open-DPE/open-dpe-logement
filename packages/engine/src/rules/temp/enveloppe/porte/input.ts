import * as models from "@open-dpe-logement/schemas";

export type PorteInput = {
	u_saisi: number | null;
	taux_vitrage: ReturnType<typeof set_taux_vitrage>;
	type_vitrage: ReturnType<typeof set_type_vitrage>;
	isolation: ReturnType<typeof set_isolation>;
	materiau: ReturnType<typeof set_materiau>;
	presence_sas: boolean;
};

export function create_input(porte: models.enveloppe.porte.Porte): PorteInput {
	return {
		u_saisi: porte.u,
		isolation: set_isolation({ isolation: porte.isolation }),
		materiau: set_materiau({ materiau: porte.materiau }),
		presence_sas: porte.position.presence_sas,
		type_vitrage: set_type_vitrage({
			type_vitrage: porte.vitrage?.type ?? null,
		}),
		taux_vitrage: set_taux_vitrage({
			surface: porte.position.surface,
			surface_vitrage: porte.vitrage?.surface ?? 0,
		}),
	};
}

/**
 * @param props.surface : Surface de la porte en m²
 * @param props.surface_vitrage : Surface de vitrage de la porte en m²
 * @returns Taux de vitrage de la porte [0-1]
 */
export function set_taux_vitrage(props: {
	surface: number;
	surface_vitrage: number;
}): number {
	return props.surface > 0 ? props.surface_vitrage / props.surface : 0;
}

/**
 * @param props.isolation : État d'isolation de la porte saisi
 * @returns État d'isolation de la porte retenu
 */
export function set_isolation(props: { isolation: boolean | null }): boolean {
	return props.isolation ? true : false;
}

/**
 * @param props.materiau : Matériau de la porte saisi
 * @returns Matériau de la porte retenu
 */
export function set_materiau(props: {
	materiau: models.enveloppe.porte.MateriauPorte | null;
}): models.enveloppe.porte.MateriauPorte {
	return props.materiau ?? models.enveloppe.porte.MateriauPorte.enum.pvc;
}

/**
 * @param props.type_vitrage : Type de vitrage de la porte saisi
 * @returns Type de vitrage de la porte retenu
 */
export function set_type_vitrage(props: {
	type_vitrage: models.enveloppe.porte.TypeVitrage | null;
}): models.enveloppe.porte.TypeVitrage {
	return (
		props.type_vitrage ?? models.enveloppe.porte.TypeVitrage.enum.simple_vitrage
	);
}
