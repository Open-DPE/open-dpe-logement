import * as models from "@open-dpe-logement/schemas";

type Paroi = ParoiOpaque | Ouverture;

type ParoiOpaque =
	| models.enveloppe.mur.Mur
	| models.enveloppe.plancherBas.PlancherBas
	| models.enveloppe.plancherHaut.PlancherHaut;

type Ouverture = models.enveloppe.porte.Porte | models.enveloppe.baie.Baie;

export type ParoiInput = {
	mitoyennete: models.enveloppe.common.Mitoyennete;
	surface: number;
	isolation_aiu: boolean;
	type_local_non_chauffe: models.enveloppe.localNonChauffe.TypeLocalNonChauffe | null;
};
