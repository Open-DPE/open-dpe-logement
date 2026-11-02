import { TypeBatiment } from "./batiment.js";
import { Typologie, Position, Appartement } from "./batiment.appartement.js";

export {
	type Batiment,
	type Maison,
	type Immeuble,
	isMaison,
	isImmeuble,
} from "./batiment.js";

export type { TypeBatiment };

export type { Typologie, Position, Appartement };

export const enums = {
	type_batiment: TypeBatiment.enum,
	typologie: Typologie.enum,
	position: Position.enum,
};
