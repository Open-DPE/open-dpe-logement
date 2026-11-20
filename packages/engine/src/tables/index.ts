import climat from "./climat/index.js";
import chauffage from "./chauffage/index.js";
import ecs from "./ecs/index.js";
import enveloppe from "./enveloppe/index.js";
import generateur from "./generateur/index.js";
import production from "./production/index.js";

export default {
	...climat,
	...chauffage,
	...ecs,
	...enveloppe,
	...generateur,
	...production,
};
