import type { ReactNode } from "react";
import { Layout } from "@/components/layout/layout";
import { CODE_SOURCE, EDITEUR } from "@/content/mentions-legales";

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-extrabold text-primary">{titre}</h2>
      {children}
    </section>
  );
}

/** Valeur de l'éditeur, signalée tant qu'elle n'est pas renseignée. */
function Valeur({ value }: { value: string | null }) {
  return value ?? <span className="font-semibold text-destructive">À compléter</span>;
}

const lien = (href: string, texte: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
    {texte}
  </a>
);

/** Mentions légales et informations sur les données. */
export function MentionsLegales() {
  return (
    <Layout prev>
      <header className="mb-8 text-center">
        <h1 className="font-medium text-lg">Mentions légales</h1>
      </header>

      <article className="flex flex-col gap-8 rounded-xl bg-white p-6 text-sm leading-relaxed ring-1 ring-foreground/10">
        <Section titre="Éditeur">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-muted-foreground">Nom</dt>
            <dd><Valeur value={EDITEUR.nom} /></dd>
            <dt className="text-muted-foreground">Adresse</dt>
            <dd><Valeur value={EDITEUR.adresse} /></dd>
            <dt className="text-muted-foreground">Contact</dt>
            <dd>
              {EDITEUR.contact ? (
                <a href={`mailto:${EDITEUR.contact}`} className="text-primary underline underline-offset-4">
                  {EDITEUR.contact}
                </a>
              ) : (
                <Valeur value={null} />
              )}
            </dd>
            <dt className="text-muted-foreground">Immatriculation</dt>
            <dd><Valeur value={EDITEUR.immatriculation} /></dd>
            <dt className="text-muted-foreground">Directeur de la publication</dt>
            <dd><Valeur value={EDITEUR.directeurPublication} /></dd>
          </dl>
        </Section>

        <Section titre="Hébergement">
          <p>
            Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis —{" "}
            {lien("https://vercel.com", "vercel.com")}.
          </p>
        </Section>

        <Section titre="Résultats et méthode de calcul">
          <p>
            Les résultats sont calculés selon la méthode réglementaire du DPE (3CL-DPE 2021) à partir du DPE
            existant du logement. Ce sont des <b>estimations</b> : elles ne remplacent ni un DPE établi par un
            diagnostiqueur certifié, ni un audit énergétique, ni l'avis d'un professionnel.
          </p>
        </Section>

        <Section titre="Sources des données">
          <ul className="list flex flex-col gap-1">
            <li>
              Diagnostics : observatoire DPE-Audit de l'ADEME ({lien("https://data.ademe.fr", "data.ademe.fr")}),
              données publiques réutilisées sous Licence Ouverte.
            </li>
            <li>
              Recherche d'adresse : service de géocodage de la Géoplateforme de l'IGN (
              {lien("https://geoservices.ign.fr", "geoservices.ign.fr")}).
            </li>
            <li>
              Contenus pédagogiques : rédigés d'après les fiches mémo du programme FEEBAT, reformulés et
              illustrés pour l'application.
            </li>
          </ul>
        </Section>

        <Section titre="Propriété intellectuelle">
          <p>
            Le code source de l'application est publié sous Licence Ouverte 2.0
            {CODE_SOURCE ? <> : {lien(CODE_SOURCE, CODE_SOURCE.replace(/^https?:\/\//, ""))}</> : null}. Les
            logos des partenaires restent la propriété de leurs titulaires.
          </p>
        </Section>

        <Section titre="Données personnelles">
          <p>
            L'application ne demande aucun compte et n'utilise aucun cookie de suivi ni outil de mesure
            d'audience. Les simulations sont enregistrées uniquement dans le stockage local du navigateur :
            elles ne quittent pas l'appareil, sauf partage volontaire d'un lien.
          </p>
          <p>
            Pour retrouver un DPE, l'adresse saisie est envoyée au service de géocodage de l'IGN et à l'API de
            l'ADEME. Le numéro du DPE choisi est transmis à l'ADEME par le serveur de l'application. Comme tout
            hébergeur, Vercel enregistre des journaux techniques (dont l'adresse IP) pour assurer la sécurité du
            service. Les numéros des DPE que l'application ne parvient pas à traiter sont conservés, sans
            autre information, pour améliorer l'outil.
          </p>
          <p>
            Pour toute question sur vos données, contactez l'éditeur. Vous pouvez aussi adresser une réclamation
            à la CNIL ({lien("https://www.cnil.fr", "cnil.fr")}).
          </p>
        </Section>
      </article>
    </Layout>
  );
}
