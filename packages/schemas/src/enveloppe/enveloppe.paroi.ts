import type { Baie } from "./enveloppe.baie.js";
import type { Mur } from "./enveloppe.mur.js";
import type { PlancherBas } from "./enveloppe.plancher-bas.js";
import type { PlancherHaut } from "./enveloppe.plancher-haut.js";
import type { Porte } from "./enveloppe.porte.js";
import { TypeParoi } from "./enveloppe.paroi.common.js";

export type Paroi = Mur | Baie | Porte | PlancherBas | PlancherHaut;

export const isBaie = (value: Paroi): value is Baie =>
	value._kind === TypeParoi.baie;

export const isMur = (value: Paroi): value is Mur =>
	value._kind === TypeParoi.mur;

export const isPorte = (value: Paroi): value is Porte =>
	value._kind === TypeParoi.porte;

export const isPlancherBas = (value: Paroi): value is PlancherBas =>
	value._kind === TypeParoi.plancher_bas;

export const isPlancherHaut = (value: Paroi): value is PlancherHaut =>
	value._kind === TypeParoi.plancher_haut;
