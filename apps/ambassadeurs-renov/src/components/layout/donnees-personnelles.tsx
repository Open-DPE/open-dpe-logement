import { HouseIcon, ShieldUserIcon, SendIcon } from "lucide-react";
import { NavLink } from "react-router";
import { Contenu, Encadre, Section } from "@/components/fiche/blocs";
import { Panneau } from "@/components/fiche/panneau";

/** « Protection de vos données personnelles », au design des fiches. */
export function DonneesPersonnelles() {
  return (
    <Panneau
      sousTitre="Vos données"
      titre="Protection de vos données personnelles"
      trigger={
        <button type="button" aria-label="Protection de vos données" className="rounded-md p-1 outline-none focus-visible:ring-3 focus-visible:ring-white/60">
          <ShieldUserIcon size={20} />
        </button>
      }
    >
      <Contenu>
        <Section titre="L'essentiel">
          <p>
            L'application ne demande <b>aucun compte</b> et n'utilise <b>aucun cookie de suivi</b> ni outil de
            mesure d'audience.
          </p>
        </Section>

        <Encadre
          titre="Ce qui reste dans votre navigateur"
          icone={<HouseIcon className="size-4 text-primary" />}
          className="border-primary/30 bg-primary/5"
        >
          <p>
            Vos simulations et vos scénarios sont enregistrés uniquement sur votre appareil. Ils n'en sortent que
            si vous partagez un lien.
          </p>
        </Encadre>

        <Encadre
          titre="Ce qui est transmis"
          icone={<SendIcon className="size-4 text-orange-600" />}
          className="border-orange-200 bg-orange-50/60"
        >
          <ul className="list flex flex-col gap-1">
            <li>L'adresse saisie, aux services publics de l'IGN (Géoplateforme) et de l'ADEME, pour retrouver le DPE.</li>
            <li>Le numéro du DPE choisi, à l'ADEME, par le serveur de l'application hébergé par Vercel.</li>
            <li>Le numéro des DPE que l'application ne parvient pas à traiter, conservé pour améliorer l'outil.</li>
          </ul>
        </Encadre>

        <p className="text-xs text-muted-foreground">
          Pour en savoir plus :{" "}
          <NavLink to="/mentions-legales" className="text-primary underline underline-offset-4">
            mentions légales et données personnelles
          </NavLink>
          .
        </p>
      </Contenu>
    </Panneau>
  );
}
