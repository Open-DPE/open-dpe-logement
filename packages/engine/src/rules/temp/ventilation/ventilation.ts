import { ventilation } from "@open-dpe-logement/schemas";
import installation from "./installation.js";
import { type Context } from "../../core.js";

type Props = { context: Context };

function caux(props: Props): number {
	const { context } = props;
	const installations = context.situation.ventilation.installations;
	return installations.reduce(
		(s, i) => (s += context.get("ventilation . installation . caux", i)),
		0,
	);
}

function hvent(props: Props): number {
	const { context } = props;
	const installations = context.situation.ventilation.installations;
	return installations.reduce(
		(s, i) => (s += context.get("ventilation . installation . hvent", i)),
		0,
	);
}

function smea_conv(props: Props): number {
	const { context } = props;
	const installations = context.situation.ventilation.installations;
	return installations.reduce(
		(s, i) =>
			(s +=
				context.get("ventilation . installation . smea conv", i) *
				context.get("ventilation . installation . rdim", i)),
		0,
	);
}

function qvarep_conv(props: Props): number {
	const { context } = props;
	const installations = context.situation.ventilation.installations;
	return installations.reduce(
		(s, i) =>
			(s +=
				context.get("ventilation . installation . qvarep conv", i) *
				context.get("ventilation . installation . rdim", i)),
		0,
	);
}

function qvasouf_conv(props: Props): number {
	const { context } = props;
	const installations = context.situation.ventilation.installations;
	return installations.reduce(
		(s, i) =>
			(s +=
				context.get("ventilation . installation . qvasouf conv", i) *
				context.get("ventilation . installation . rdim", i)),
		0,
	);
}

function surface(props: Props): number {
	const installations = props.context.situation.ventilation.installations;
	return installations.reduce((s, i) => (s += i.surface), 0);
}

export default {
	"ventilation . caux": caux,
	"ventilation . hvent": hvent,
	"ventilation . smea conv": smea_conv,
	"ventilation . qvarep conv": qvarep_conv,
	"ventilation . qvasouf conv": qvasouf_conv,
	"ventilation . surface": surface,
	...installation,
};
