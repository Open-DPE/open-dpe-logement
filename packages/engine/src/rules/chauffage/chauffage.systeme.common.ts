import { chauffage } from "../common.js";

export type Systeme = {
	systeme: chauffage.systeme.Systeme;
	generateur: chauffage.generateur.Generateur;
	installation: chauffage.installation.Installation;
};

export type SystemeCentral = Systeme & {
	systeme: chauffage.systeme.SystemeCentral;
};

export type SystemeDivise = Systeme & {
	systeme: chauffage.systeme.SystemeDivise;
};

/**
 * @rule chauffage . systeme . est divise
 */
export function estSystemeDivise(value: Systeme): value is SystemeDivise {
	return chauffage.systeme.isSystemeDivise(value.systeme);
}

/**
 * @rule chauffage . systeme . est central
 */
export function estSystemeCentral(value: Systeme): value is SystemeCentral {
	return chauffage.systeme.isSystemeCentral(value.systeme);
}
