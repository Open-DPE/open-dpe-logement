import ecs from "./ecs.js";
import generateur from "./ecs.generateur.js";
import installation from "./ecs.installation.js";
import systeme from "./ecs.systeme.js";

const rules: typeof ecs &
	typeof installation &
	typeof generateur &
	typeof systeme = {
	...ecs,
	...generateur,
	...installation,
	...systeme,
};

export default rules;
