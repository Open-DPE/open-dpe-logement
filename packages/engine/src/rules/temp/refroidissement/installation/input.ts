import * as models from "@open-dpe-logement/schemas";

export type InstallationInput = {
	surface_installation: number;
	surface_installations: number;
};

export function create_input(props: {
	installation: models.refroidissement.installation.Installation;
	diagnostic: models.diagnostic.Diagnostic;
}): InstallationInput {
	const { installation, diagnostic } = props;
	return {
		surface_installation: installation.surface,
		surface_installations: diagnostic.refroidissement.installations.reduce(
			(sum, i) => sum + i.surface,
			0,
		),
	};
}
