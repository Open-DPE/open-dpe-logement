import * as types from "./types.js";

export function isDPELogement(value: types.DPE): value is types.DPELogement {
	return !isDPEImmeuble(value);
}

export function isDPEImmeuble(value: types.DPE): value is types.DPEImmeuble {
	return "dpe_immeuble" in value;
}

export function isDPEv2(value: types.DPE): value is types.v2.DPE {
	return (
		value.administratif.enum_version_id === "2" ||
		value.administratif.enum_version_id === "2.1"
	);
}

export function isDPEv22(value: types.DPE): value is types.v22.DPE {
	return value.administratif.enum_version_id === "2.2";
}

export function isDPEv23(value: types.DPE): value is types.v23.DPE {
	return value.administratif.enum_version_id === "2.3";
}

export function isDPEv24(value: types.DPE): value is types.v24.DPE {
	return value.administratif.enum_version_id === "2.4";
}

export function isDPEv25(value: types.DPE): value is types.v25.DPE {
	return value.administratif.enum_version_id === "2.5";
}

export function isDPEv26(value: types.DPE): value is types.v26.DPE {
	return value.administratif.enum_version_id === "2.6";
}
