import type { dpe, audit } from "@open-dpe-logement/ademe-models";

export type Input = DPEInput | AuditInput;

export type DPEInput = DPELogement & { type: "dpe" };

export type AuditInput = Audit & {
	type: "audit";
	logement: Audit["logement_collection"][number];
};

export type DPELogement =
	dpe.v22.DPE | dpe.v23.DPE | dpe.v24.DPE | dpe.v25.DPE | dpe.v26.DPE;

export type Audit = audit.Audit;
