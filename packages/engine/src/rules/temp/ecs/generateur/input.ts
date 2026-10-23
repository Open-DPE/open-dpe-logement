import * as models from "@open-dpe-logement/schemas";

export type GenerateurInput = {
	type_generateur: ReturnType<typeof set_type_generateur>;
	energie_generateur: ReturnType<typeof set_energie_generateur>;
	bienergie_generateur: models.ecs.generateur.Bienergie | null;
	annee_installation: ReturnType<typeof set_annee_installation>;
	generateur_multi_batiment: boolean;
	generateur_mixte: boolean;
	position_chauffe_eau: models.ecs.generateur.PositionChauffeEau | null;
	mode_combustion: ReturnType<typeof set_mode_combustion>;
	volume_stockage: ReturnType<typeof set_volume_stockage>;
	label_generateur: models.ecs.generateur.LabelGenerateur | null;
	presence_ventouse: ReturnType<typeof set_presence_ventouse>;
	pn_saisi: number | null;
	cop_saisi: number | null;
	rpn_saisi: number | null;
	qp0_saisi: number | null;
	pveilleuse_saisi: number | null;
};

export function create_input(props: {
	generateur: models.ecs.generateur.Generateur;
	diagnostic: models.diagnostic.Diagnostic;
}): GenerateurInput {
	const { generateur, diagnostic } = props;
	return {
		type_generateur: set_type_generateur({ type_generateur: generateur.type }),
		energie_generateur: set_energie_generateur({
			energie_generateur: generateur.energie,
		}),
		bienergie_generateur: generateur.bienergie,
		annee_installation: set_annee_installation({
			annee_installation: generateur.annee_installation,
			annee_construction_batiment: diagnostic.batiment.annee_construction,
		}),
		generateur_multi_batiment: generateur.position.generateur_multi_batiment,
		generateur_mixte: generateur.position.generateur_mixte_id !== null,
		position_chauffe_eau: generateur.position.position_chauffe_eau,
		label_generateur: generateur.signaletique.label,
		mode_combustion: set_mode_combustion({
			mode_combustion: generateur.signaletique.mode_combustion,
		}),
		volume_stockage: set_volume_stockage({
			presence_stockage: generateur.stockage !== null,
			volume_stockage: generateur.stockage?.volume ?? null,
		}),
		presence_ventouse: set_presence_ventouse({
			presence_ventouse: generateur.signaletique.presence_ventouse,
		}),
		pn_saisi: generateur.signaletique.pn,
		cop_saisi: generateur.signaletique.cop,
		rpn_saisi: generateur.signaletique.rpn,
		qp0_saisi: generateur.signaletique.qp0,
		pveilleuse_saisi: generateur.signaletique.pveilleuse,
	};
}

/**
 * @param props.type_generateur : Type de générateur d'eau chaude sanitaire saisi
 * @returns Type de générateur d'eau chaude sanitaire retenu
 */
export function set_type_generateur(props: {
	type_generateur: models.ecs.generateur.TypeGenerateur | null;
}): models.ecs.generateur.TypeGenerateur {
	const { type_generateur } = props;
	return type_generateur ?? models.ecs.generateur.TypeGenerateur.enum.chaudiere;
}

/**
 * @param props.energie_generateur : Energie du générateur d'eau chaude sanitaire saisie
 * @returns Energie du générateur d'eau chaude sanitaire retenue
 */
export function set_energie_generateur(props: {
	energie_generateur: models.ecs.generateur.EnergieEcs | null;
}): models.ecs.generateur.EnergieEcs {
	const { energie_generateur } = props;
	return energie_generateur ?? models.common.Energie.enum.fioul;
}

/**
 * @param props.mode_combustion : Mode de combustion du générateur d'eau chaude sanitaire saisi
 * @returns Mode de combustion du générateur d'eau chaude sanitaire retenu
 */
export function set_mode_combustion(props: {
	mode_combustion: models.ecs.generateur.ModeCombustion | null;
}): models.ecs.generateur.ModeCombustion {
	const { mode_combustion } = props;
	return mode_combustion ?? models.ecs.generateur.ModeCombustion.enum.standard;
}

/**
 * @param props.presence_ventouse : Présence d'une ventouse sur le générateur d'eau chaude sanitaire saisie
 * @returns Présence d'une ventouse sur le générateur d'eau chaude sanitaire retenue
 */
export function set_presence_ventouse(props: {
	presence_ventouse: boolean | null;
}): boolean {
	const { presence_ventouse } = props;
	return presence_ventouse ?? false;
}

/**
 * @param props.annee_installation : Année d'installation du générateur d'eau chaude sanitaire saisie
 * @param props.annee_construction_batiment : Année de construction du bâtiment
 * @returns Année d'installation du générateur d'eau chaude sanitaire retenue
 */
export function set_annee_installation(props: {
	annee_installation: number | null;
	annee_construction_batiment: number;
}): number {
	const { annee_installation, annee_construction_batiment } = props;
	return annee_installation ?? annee_construction_batiment;
}

/**
 * @param props.volume_stockage : Volume de stockage d'eau chaude sanitaire en litres saisi
 * @returns Volume de stockage d'eau chaude sanitaire en litres retenu
 */
export function set_volume_stockage(props: {
	presence_stockage: boolean;
	volume_stockage: number | null;
}): number {
	const { presence_stockage, volume_stockage } = props;
	return presence_stockage ? (volume_stockage ?? 50) : 0;
}
