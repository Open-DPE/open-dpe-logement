import * as models from "@open-dpe-logement/schemas";
import { define } from "../shared/components.js";

const MAP: Record<string, Record<string, string>> = {};

MAP["scenario"] = {
	[models.common.Scenario.conventionnel]: "Scénario conventionnel",
	[models.common.Scenario.depensier]: "Scénario dépensier",
};

MAP["usage"] = {
	[models.common.Usage.chauffage]: "Chauffage",
	[models.common.Usage.ecs]: "Eau chaude sanitaire",
	[models.common.Usage.refroidissement]: "Refroidissement",
	[models.common.Usage.eclairage]: "Éclairage",
	[models.common.Usage.auxiliaires]: "Auxiliaires",
};

MAP["usage-electricite"] = {
	[models.common.UsageElectricite.chauffage]: "Chauffage",
	[models.common.UsageElectricite.refroidissement]: "Refroidissement",
	[models.common.UsageElectricite.ecs]: "Eau chaude sanitaire",
	[models.common.UsageElectricite.eclairage]: "Éclairage",
	[models.common.UsageElectricite.auxiliaires_ventilation]:
		"Auxiliaires de ventilation",
	[models.common.UsageElectricite.auxiliaires_distribution]:
		"Auxiliaires de distribution",
	[models.common.UsageElectricite.autres]: "Autres",
};

MAP["batiment:type"] = {
	[models.batiment.TypeBatiment.maison]: "Maison individuelle",
	[models.batiment.TypeBatiment.immeuble]: "Immeuble collectif",
};

MAP["diagnostic:methode"] = {
	[models.diagnostic.Methode.maison]: "Maison individuelle",
	[models.diagnostic.Methode.immeuble]: "Immeuble collectif",
	[models.diagnostic.Methode.appartement]: "Appartement",
};

MAP["zone-climatique"] = {
	[models.common.ZoneClimatique.H1a]: "H1a",
	[models.common.ZoneClimatique.H1b]: "H1b",
	[models.common.ZoneClimatique.H1c]: "H1c",
	[models.common.ZoneClimatique.H2a]: "H2a",
	[models.common.ZoneClimatique.H2b]: "H2b",
	[models.common.ZoneClimatique.H2c]: "H2c",
	[models.common.ZoneClimatique.H2d]: "H2d",
	[models.common.ZoneClimatique.H3]: "H3",
};

MAP["energie"] = {
	[models.common.Energie.electricite]: "Électricité",
	[models.common.Energie.electricite_renouvelable]:
		"Électricité d'origine renouvelable",
	[models.common.Energie.gaz_naturel]: "Gaz naturel",
	[models.common.Energie.gpl]: "GPL",
	[models.common.Energie.fioul]: "Fioul",
	[models.common.Energie.charbon]: "Charbon",
	[models.common.Energie.bois_buche]: "Bois - Bûche",
	[models.common.Energie.bois_plaquette]: "Bois - Plaquette",
	[models.common.Energie.bois_granule]: "Bois - Granule",
	[models.common.Energie.reseau_urbain]: "Réseau urbain",
};

MAP["diagnostic:etiquette"] = {
	[models.diagnostic.Etiquette.A]: "A",
	[models.diagnostic.Etiquette.B]: "B",
	[models.diagnostic.Etiquette.C]: "C",
	[models.diagnostic.Etiquette.D]: "D",
	[models.diagnostic.Etiquette.E]: "E",
	[models.diagnostic.Etiquette.F]: "F",
	[models.diagnostic.Etiquette.G]: "G",
};

MAP["mois"] = {
	[models.common.Mois.janvier]: "Janvier",
	[models.common.Mois.fevrier]: "Février",
	[models.common.Mois.mars]: "Mars",
	[models.common.Mois.avril]: "Avril",
	[models.common.Mois.mai]: "Mai",
	[models.common.Mois.juin]: "Juin",
	[models.common.Mois.juillet]: "Juillet",
	[models.common.Mois.aout]: "Août",
	[models.common.Mois.septembre]: "Septembre",
	[models.common.Mois.octobre]: "Octobre",
	[models.common.Mois.novembre]: "Novembre",
	[models.common.Mois.decembre]: "Décembre",
};

MAP["enveloppe:confort-ete"] = {
	[models.enveloppe.ConfortEte.bon]: "Bon",
	[models.enveloppe.ConfortEte.moyen]: "Moyen",
	[models.enveloppe.ConfortEte.insuffisant]: "Insuffisant",
};

// --- Générateur ---

MAP["generateur:type"] = {
	[models.generateur.TypeGenerateur.chaudiere]: "Chaudière",
	[models.generateur.TypeGenerateur.chaudiere_murale]: "Chaudière murale",
	[models.generateur.TypeGenerateur.poele_bouilleur]: "Poêle bouilleur",
	[models.generateur.TypeGenerateur.radiateur_gaz]: "Radiateur gaz",
	[models.generateur.TypeGenerateur.convecteur_bi_jonction]:
		"Convecteur bi-jonction",
	[models.generateur.TypeGenerateur.convecteur_electrique]:
		"Convecteur électrique",
	[models.generateur.TypeGenerateur.panneau_rayonnant_electrique]:
		"Panneau rayonnant électrique",
	[models.generateur.TypeGenerateur.plafond_rayonnant_electrique]:
		"Plafond rayonnant électrique",
	[models.generateur.TypeGenerateur.plancher_rayonnant_electrique]:
		"Plancher rayonnant électrique",
	[models.generateur.TypeGenerateur.radiateur_electrique]:
		"Radiateur électrique",
	[models.generateur.TypeGenerateur.radiateur_electrique_accumulation]:
		"Radiateur électrique à accumulation",
	[models.generateur.TypeGenerateur.generateur_air_chaud]:
		"Générateur d'air chaud",
	[models.generateur.TypeGenerateur.pac_air_air]: "Pompe à chaleur air / air",
	[models.generateur.TypeGenerateur.pac_air_eau]: "Pompe à chaleur air / eau",
	[models.generateur.TypeGenerateur.pac_eau_eau]: "Pompe à chaleur eau / eau",
	[models.generateur.TypeGenerateur.pac_eau_glycolee_eau]:
		"Pompe à chaleur eau glycolée / eau",
	[models.generateur.TypeGenerateur.pac_geothermique]:
		"Pompe à chaleur géothermique",
	[models.generateur.TypeGenerateur.cuisiniere]: "Cuisinière",
	[models.generateur.TypeGenerateur.foyer_ferme]: "Foyer fermé",
	[models.generateur.TypeGenerateur.insert]: "Insert",
	[models.generateur.TypeGenerateur.poele]: "Poêle",
	[models.generateur.TypeGenerateur.chauffe_eau]: "Chauffe-eau",
	[models.generateur.TypeGenerateur.cet_air_ambiant]:
		"Chauffe-eau thermodynamique sur air ambiant",
	[models.generateur.TypeGenerateur.cet_air_exterieur]:
		"Chauffe-eau thermodynamique sur air extérieur",
	[models.generateur.TypeGenerateur.cet_air_extrait]:
		"Chauffe-eau thermodynamique sur air extrait",
	[models.generateur.TypeGenerateur.climatiseur]: "Climatiseur",
	[models.generateur.TypeGenerateur.reseau_urbain]: "Réseau de chaleur",
};

MAP["generateur:mode-combustion"] = {
	[models.generateur.ModeCombustion.standard]: "Standard",
	[models.generateur.ModeCombustion.basse_temperature]: "Basse température",
	[models.generateur.ModeCombustion.condensation]: "Condensation",
};

MAP["generateur:label"] = {
	[models.generateur.Label.flamme_verte]: "Flamme verte",
	[models.generateur.Label.nf_performance]: "NF Performance",
	[models.generateur.Label.ne_performance_a]: "NE Performance - A",
	[models.generateur.Label.ne_performance_b]: "NE Performance - B",
	[models.generateur.Label.ne_performance_c]: "NE Performance - C",
};

// --- Chauffage ---

MAP["chauffage:type"] = {
	[models.chauffage.TypeChauffage.central]: "Chauffage central",
	[models.chauffage.TypeChauffage.divise]: "Chauffage divisé",
};

MAP["chauffage:taux-charge"] = {
	[models.chauffage.TauxCharge["5"]]: "5 %",
	[models.chauffage.TauxCharge["15"]]: "15 %",
	[models.chauffage.TauxCharge["25"]]: "25 %",
	[models.chauffage.TauxCharge["35"]]: "35 %",
	[models.chauffage.TauxCharge["45"]]: "45 %",
	[models.chauffage.TauxCharge["55"]]: "55 %",
	[models.chauffage.TauxCharge["65"]]: "65 %",
	[models.chauffage.TauxCharge["75"]]: "75 %",
	[models.chauffage.TauxCharge["85"]]: "85 %",
	[models.chauffage.TauxCharge["95"]]: "95 %",
};

MAP["chauffage:systeme:role"] = {
	[models.chauffage.systeme.Role.base]: "Base",
	[models.chauffage.systeme.Role.releve]: "Relève",
	[models.chauffage.systeme.Role.appoint]: "Appoint",
};

MAP["chauffage:systeme:type-distribution"] = {
	[models.chauffage.systeme.TypeDistribution.hydraulique]:
		"Distribution hydraulique",
	[models.chauffage.systeme.TypeDistribution.aeraulique]:
		"Distribution aéraulique",
};

MAP["chauffage:emetteur:temperature-distribution"] = {
	[models.chauffage.emetteur.TemperatureDistribution.basse]:
		"Basse température",
	[models.chauffage.emetteur.TemperatureDistribution.moyenne]:
		"Moyenne température",
	[models.chauffage.emetteur.TemperatureDistribution.haute]:
		"Haute température",
};

MAP["chauffage:emetteur:type"] = {
	[models.chauffage.emetteur.TypeEmetteur.plancher_chauffant]:
		"Plancher chauffant",
	[models.chauffage.emetteur.TypeEmetteur.plafond_chauffant]:
		"Plafond chauffant",
	[models.chauffage.emetteur.TypeEmetteur.radiateur_monotube]:
		"Radiateur monotube",
	[models.chauffage.emetteur.TypeEmetteur.radiateur_bitube]: "Radiateur bitube",
	[models.chauffage.emetteur.TypeEmetteur.radiateur]: "Radiateur",
	[models.chauffage.emetteur.TypeEmetteur.autres]: "Autres",
};

MAP["chauffage:systeme:type-emission"] = {
	[models.chauffage.systeme.TypeEmission.radiateur]: "Radiateur",
	[models.chauffage.systeme.TypeEmission.air_souffle]: "Air soufflé",
	[models.chauffage.systeme.TypeEmission.plancher_chauffant]:
		"Plancher chauffant",
	[models.chauffage.systeme.TypeEmission.plafond_chauffant]:
		"Plafond chauffant",
};

MAP["chauffage:installation:type-programmation"] = {
	[models.chauffage.installation.TypeProgrammation.absent]:
		"Absence de programmation",
	[models.chauffage.installation.TypeProgrammation
		.central_sans_minimum_temperature]:
		"Programmation centrale sans minimum de température",
	[models.chauffage.installation.TypeProgrammation
		.central_avec_minimum_temperature]:
		"Programmation centrale avec minimum de température",
};

MAP["chauffage:installation:type-regulation"] = {
	[models.chauffage.installation.TypeRegulation.absent]:
		"Absence de régulation",
	[models.chauffage.installation.TypeRegulation.sans_detection_presence]:
		"Régulation pièce par pièce sans détection de présence",
	[models.chauffage.installation.TypeRegulation.avec_detection_presence]:
		"Régulation pièce par pièce avec détection de présence",
};

MAP["chauffage:installation:usage-solaire"] = {
	[models.chauffage.installation.UsageSolaire.chauffage]: "Chauffage",
	[models.chauffage.installation.UsageSolaire.chauffage_ecs]: "Chauffage + ECS",
};

// --- ECS ---

MAP["ecs:systeme:bouclage"] = {
	[models.ecs.systeme.Bouclage.non_boucle]: "Réseau non bouclé",
	[models.ecs.systeme.Bouclage.boucle]: "Réseau bouclé",
	[models.ecs.systeme.Bouclage.trace]: "Réseau tracé",
};

MAP["ecs:installation:usage-solaire"] = {
	[models.ecs.installation.UsageSolaire.ecs]: "ECS seule",
	[models.ecs.installation.UsageSolaire.chauffage_ecs]: "Chauffage + ECS",
};

// --- Ventilation ---

MAP["ventilation:installation:type"] = {
	[models.ventilation.installation.TypeVentilation
		.ventilation_ouverture_fenetres]: "Ventilation par ouverture des fenêtres",
	[models.ventilation.installation.TypeVentilation
		.ventilation_entrees_air_hautes_basses]:
		"Ventilation par entrées d'air hautes et basses",
	[models.ventilation.installation.TypeVentilation
		.vmc_simple_flux_autoreglable]: "VMC Simple flux autoréglable",
	[models.ventilation.installation.TypeVentilation
		.vmc_simple_flux_hygroreglable_a]: "VMC Simple flux hygroréglable - Type A",
	[models.ventilation.installation.TypeVentilation
		.vmc_simple_flux_hygroreglable_gaz]: "VMC Simple flux hygroréglable Gaz",
	[models.ventilation.installation.TypeVentilation
		.vmc_simple_flux_hygroreglable_b]: "VMC Simple flux hygroréglable - Type B",
	[models.ventilation.installation.TypeVentilation
		.vmc_basse_pression_autoreglable]: "VMC Basse pression autoréglable",
	[models.ventilation.installation.TypeVentilation
		.vmc_basse_pression_hygroreglable_a]:
		"VMC Basse pression hygroréglable - Type A",
	[models.ventilation.installation.TypeVentilation
		.vmc_basse_pression_hygroreglable_b]:
		"VMC Basse pression hygroréglable - Type B",
	[models.ventilation.installation.TypeVentilation.vmc_double_flux]:
		"VMC Double flux",
	[models.ventilation.installation.TypeVentilation
		.ventilation_naturelle_conduit]: "Ventilation naturelle par conduit",
	[models.ventilation.installation.TypeVentilation.ventilation_hybride]:
		"Ventilation hybride",
	[models.ventilation.installation.TypeVentilation
		.ventilation_hybride_entrees_air_hygroreglables]:
		"Ventilation hybride avec entrées d'air hygroréglables",
	[models.ventilation.installation.TypeVentilation
		.ventilation_mecanique_conduit]:
		"Ventilation mécanique sur conduit existant",
	[models.ventilation.installation.TypeVentilation
		.ventilation_naturelle_conduit_entrees_air_hygroreglables]:
		"Ventilation naturelle par conduit avec entrées d'air hygroréglables",
	[models.ventilation.installation.TypeVentilation.puits_climatique]:
		"Puits climatique",
	[models.ventilation.installation.TypeVentilation
		.ventilation_mecanique_insufflation]:
		"Ventilation mécanique par insufflation",
};

// --- Bâtiment ---

MAP["batiment:appartement:position"] = {
	[models.batiment.appartement.Position.rdc]: "Appartement en rez-de-chaussée",
	[models.batiment.appartement.Position.etage_intermediaire]:
		"Appartement en étage intermédiaire",
	[models.batiment.appartement.Position.dernier_etage]:
		"Appartement au dernier étage",
};

MAP["batiment:appartement:typologie"] = {
	[models.batiment.appartement.Typologie.T1]: "T1",
	[models.batiment.appartement.Typologie.T2]: "T2",
	[models.batiment.appartement.Typologie.T3]: "T3",
	[models.batiment.appartement.Typologie.T4]: "T4",
	[models.batiment.appartement.Typologie.T5]: "T5",
	[models.batiment.appartement.Typologie.T6]: "T6",
	[models.batiment.appartement.Typologie.T7]: "T7 et plus",
};

MAP["batiment:code-departement"] = {
	[models.batiment.CodeDepartement["01"]]: "Ain",
	[models.batiment.CodeDepartement["02"]]: "Aisne",
	[models.batiment.CodeDepartement["03"]]: "Allier",
	[models.batiment.CodeDepartement["04"]]: "Alpes-de-Haute-Provence",
	[models.batiment.CodeDepartement["05"]]: "Hautes-Alpes",
	[models.batiment.CodeDepartement["06"]]: "Alpes-Maritimes",
	[models.batiment.CodeDepartement["07"]]: "Ardèche",
	[models.batiment.CodeDepartement["08"]]: "Ardennes",
	[models.batiment.CodeDepartement["09"]]: "Ariège",
	[models.batiment.CodeDepartement["10"]]: "Aube",
	[models.batiment.CodeDepartement["11"]]: "Aude",
	[models.batiment.CodeDepartement["12"]]: "Aveyron",
	[models.batiment.CodeDepartement["13"]]: "Bouches-du-Rhône",
	[models.batiment.CodeDepartement["14"]]: "Calvados",
	[models.batiment.CodeDepartement["15"]]: "Cantal",
	[models.batiment.CodeDepartement["16"]]: "Charente",
	[models.batiment.CodeDepartement["17"]]: "Charente-Maritime",
	[models.batiment.CodeDepartement["18"]]: "Cher",
	[models.batiment.CodeDepartement["19"]]: "Corrèze",
	[models.batiment.CodeDepartement["2A"]]: "Corse-du-Sud",
	[models.batiment.CodeDepartement["2B"]]: "Haute-Corse",
	[models.batiment.CodeDepartement["21"]]: "Côte-d'Or",
	[models.batiment.CodeDepartement["22"]]: "Côtes-d'Armor",
	[models.batiment.CodeDepartement["23"]]: "Creuse",
	[models.batiment.CodeDepartement["24"]]: "Dordogne",
	[models.batiment.CodeDepartement["25"]]: "Doubs",
	[models.batiment.CodeDepartement["26"]]: "Drôme",
	[models.batiment.CodeDepartement["27"]]: "Eure",
	[models.batiment.CodeDepartement["28"]]: "Eure-et-Loir",
	[models.batiment.CodeDepartement["29"]]: "Finistère",
	[models.batiment.CodeDepartement["30"]]: "Gard",
	[models.batiment.CodeDepartement["31"]]: "Haute-Garonne",
	[models.batiment.CodeDepartement["32"]]: "Gers",
	[models.batiment.CodeDepartement["33"]]: "Gironde",
	[models.batiment.CodeDepartement["34"]]: "Hérault",
	[models.batiment.CodeDepartement["35"]]: "Ille-et-Vilaine",
	[models.batiment.CodeDepartement["36"]]: "Indre",
	[models.batiment.CodeDepartement["37"]]: "Indre-et-Loire",
	[models.batiment.CodeDepartement["38"]]: "Isère",
	[models.batiment.CodeDepartement["39"]]: "Jura",
	[models.batiment.CodeDepartement["40"]]: "Landes",
	[models.batiment.CodeDepartement["41"]]: "Loir-et-Cher",
	[models.batiment.CodeDepartement["42"]]: "Loire",
	[models.batiment.CodeDepartement["43"]]: "Haute-Loire",
	[models.batiment.CodeDepartement["44"]]: "Loire-Atlantique",
	[models.batiment.CodeDepartement["45"]]: "Loiret",
	[models.batiment.CodeDepartement["46"]]: "Lot",
	[models.batiment.CodeDepartement["47"]]: "Lot-et-Garonne",
	[models.batiment.CodeDepartement["48"]]: "Lozère",
	[models.batiment.CodeDepartement["49"]]: "Maine-et-Loire",
	[models.batiment.CodeDepartement["50"]]: "Manche",
	[models.batiment.CodeDepartement["51"]]: "Marne",
	[models.batiment.CodeDepartement["52"]]: "Haute-Marne",
	[models.batiment.CodeDepartement["53"]]: "Mayenne",
	[models.batiment.CodeDepartement["54"]]: "Meurthe-et-Moselle",
	[models.batiment.CodeDepartement["55"]]: "Meuse",
	[models.batiment.CodeDepartement["56"]]: "Morbihan",
	[models.batiment.CodeDepartement["57"]]: "Moselle",
	[models.batiment.CodeDepartement["58"]]: "Nièvre",
	[models.batiment.CodeDepartement["59"]]: "Nord",
	[models.batiment.CodeDepartement["60"]]: "Oise",
	[models.batiment.CodeDepartement["61"]]: "Orne",
	[models.batiment.CodeDepartement["62"]]: "Pas-de-Calais",
	[models.batiment.CodeDepartement["63"]]: "Puy-de-Dôme",
	[models.batiment.CodeDepartement["64"]]: "Pyrénées-Atlantiques",
	[models.batiment.CodeDepartement["65"]]: "Hautes-Pyrénées",
	[models.batiment.CodeDepartement["66"]]: "Pyrénées-Orientales",
	[models.batiment.CodeDepartement["67"]]: "Bas-Rhin",
	[models.batiment.CodeDepartement["68"]]: "Haut-Rhin",
	[models.batiment.CodeDepartement["69"]]: "Rhône",
	[models.batiment.CodeDepartement["70"]]: "Haute-Saône",
	[models.batiment.CodeDepartement["71"]]: "Saône-et-Loire",
	[models.batiment.CodeDepartement["72"]]: "Sarthe",
	[models.batiment.CodeDepartement["73"]]: "Savoie",
	[models.batiment.CodeDepartement["74"]]: "Haute-Savoie",
	[models.batiment.CodeDepartement["75"]]: "Paris",
	[models.batiment.CodeDepartement["76"]]: "Seine-Maritime",
	[models.batiment.CodeDepartement["77"]]: "Seine-et-Marne",
	[models.batiment.CodeDepartement["78"]]: "Yvelines",
	[models.batiment.CodeDepartement["79"]]: "Deux-Sèvres",
	[models.batiment.CodeDepartement["80"]]: "Somme",
	[models.batiment.CodeDepartement["81"]]: "Tarn",
	[models.batiment.CodeDepartement["82"]]: "Tarn-et-Garonne",
	[models.batiment.CodeDepartement["83"]]: "Var",
	[models.batiment.CodeDepartement["84"]]: "Vaucluse",
	[models.batiment.CodeDepartement["85"]]: "Vendée",
	[models.batiment.CodeDepartement["86"]]: "Vienne",
	[models.batiment.CodeDepartement["87"]]: "Haute-Vienne",
	[models.batiment.CodeDepartement["88"]]: "Vosges",
	[models.batiment.CodeDepartement["89"]]: "Yonne",
	[models.batiment.CodeDepartement["90"]]: "Territoire de Belfort",
	[models.batiment.CodeDepartement["91"]]: "Essonne",
	[models.batiment.CodeDepartement["92"]]: "Hauts-de-Seine",
	[models.batiment.CodeDepartement["93"]]: "Seine-Saint-Denis",
	[models.batiment.CodeDepartement["94"]]: "Val-de-Marne",
	[models.batiment.CodeDepartement["95"]]: "Val-d'Oise",
};

// --- Production ---

MAP["production:panneau-photovoltaique:orientation"] = {
	[models.production.panneauPhotovoltaique.Orientation.nord]: "Nord",
	[models.production.panneauPhotovoltaique.Orientation.nord_est]: "Nord-Est",
	[models.production.panneauPhotovoltaique.Orientation.est]: "Est",
	[models.production.panneauPhotovoltaique.Orientation.sud_est]: "Sud-Est",
	[models.production.panneauPhotovoltaique.Orientation.sud]: "Sud",
	[models.production.panneauPhotovoltaique.Orientation.sud_ouest]: "Sud-Ouest",
	[models.production.panneauPhotovoltaique.Orientation.ouest]: "Ouest",
	[models.production.panneauPhotovoltaique.Orientation.nord_ouest]:
		"Nord-Ouest",
};

// --- Enveloppe ---

MAP["enveloppe:inertie"] = {
	[models.enveloppe.Inertie.legere]: "Légère",
	[models.enveloppe.Inertie.moyenne]: "Moyenne",
	[models.enveloppe.Inertie.lourde]: "Lourde",
	[models.enveloppe.Inertie.tres_lourde]: "Très lourde",
};

MAP["enveloppe:paroi:type"] = {
	[models.enveloppe.paroi.TypeParoi.baie]: "Baie",
	[models.enveloppe.paroi.TypeParoi.mur]: "Mur",
	[models.enveloppe.paroi.TypeParoi.plancher_bas]: "Plancher bas",
	[models.enveloppe.paroi.TypeParoi.plancher_haut]: "Plancher haut",
	[models.enveloppe.paroi.TypeParoi.porte]: "Porte",
};

MAP["enveloppe:paroi:orientation"] = {
	[models.enveloppe.paroi.Orientation.nord]: "Nord",
	[models.enveloppe.paroi.Orientation.sud]: "Sud",
	[models.enveloppe.paroi.Orientation.est]: "Est",
	[models.enveloppe.paroi.Orientation.ouest]: "Ouest",
	[models.enveloppe.paroi.Orientation.horizontale]: "Horizontale",
};

MAP["enveloppe:paroi:mitoyennete"] = {
	[models.enveloppe.paroi.Mitoyennete.exterieur]: "Extérieur",
	[models.enveloppe.paroi.Mitoyennete.enterre]: "Enterré",
	[models.enveloppe.paroi.Mitoyennete.vide_sanitaire]: "Vide sanitaire",
	[models.enveloppe.paroi.Mitoyennete.terre_plein]: "Terre-plein",
	[models.enveloppe.paroi.Mitoyennete.sous_sol_non_chauffe]:
		"Sous-sol non chauffé",
	[models.enveloppe.paroi.Mitoyennete.local_non_chauffe]: "Local non chauffé",
	[models.enveloppe.paroi.Mitoyennete.local_non_residentiel]:
		"Local non résidentiel",
	[models.enveloppe.paroi.Mitoyennete.local_residentiel]: "Local résidentiel",
	[models.enveloppe.paroi.Mitoyennete.local_non_accessible]:
		"Local non accessible",
};

MAP["enveloppe:paroi:inertie"] = {
	[models.enveloppe.paroi.Inertie.legere]: "Inertie légère",
	[models.enveloppe.paroi.Inertie.lourde]: "Inertie lourde",
};

MAP["enveloppe:paroi:type-isolation"] = {
	[models.enveloppe.paroi.TypeIsolation.iti]: "ITI",
	[models.enveloppe.paroi.TypeIsolation.ite]: "ITE",
	[models.enveloppe.paroi.TypeIsolation.itr]: "ITR",
	[models.enveloppe.paroi.TypeIsolation.iti_ite]: "ITI + ITE",
	[models.enveloppe.paroi.TypeIsolation.itr_iti]: "ITR + ITI",
	[models.enveloppe.paroi.TypeIsolation.itr_ite]: "ITR + ITE",
	[models.enveloppe.paroi.TypeIsolation.itr_iti_ite]: "ITR + ITI + ITE",
};

MAP["enveloppe:paroi:type-pose"] = {
	[models.enveloppe.paroi.TypePose.nu_exterieur]: "Nu extérieur",
	[models.enveloppe.paroi.TypePose.nu_interieur]: "Nu intérieur",
	[models.enveloppe.paroi.TypePose.tunnel]: "Tunnel",
};

MAP["enveloppe:paroi:materiau-menuiserie"] = {
	[models.enveloppe.paroi.MateriauMenuiserie.pvc]: "PVC",
	[models.enveloppe.paroi.MateriauMenuiserie.bois]: "Bois",
	[models.enveloppe.paroi.MateriauMenuiserie.bois_metal]: "Bois-métal",
	[models.enveloppe.paroi.MateriauMenuiserie.metal]: "Métal",
};

MAP["enveloppe:paroi:type-vitrage"] = {
	[models.enveloppe.paroi.TypeVitrage.brique_verre]: "Brique de verre",
	[models.enveloppe.paroi.TypeVitrage.polycarbonate]: "Polycarbonate",
	[models.enveloppe.paroi.TypeVitrage.simple_vitrage]: "Simple vitrage",
	[models.enveloppe.paroi.TypeVitrage.double_vitrage]: "Double vitrage",
	[models.enveloppe.paroi.TypeVitrage.double_vitrage_fe]:
		"Double vitrage à faible émissivité",
	[models.enveloppe.paroi.TypeVitrage.triple_vitrage]: "Triple vitrage",
	[models.enveloppe.paroi.TypeVitrage.triple_vitrage_fe]:
		"Triple vitrage à faible émissivité",
};

MAP["enveloppe:mur:materiau"] = {
	[models.enveloppe.mur.Materiau.pierre_moellons]: "Pierre ou moellons",
	[models.enveloppe.mur.Materiau.pierre_moellons_avec_remplissage]:
		"Pierre ou moellons avec remplissage",
	[models.enveloppe.mur.Materiau.pise_ou_beton_terre]: "Pisé ou béton terre",
	[models.enveloppe.mur.Materiau.pan_bois_sans_remplissage]:
		"Pan bois sans remplissage",
	[models.enveloppe.mur.Materiau.pan_bois_avec_remplissage]:
		"Pan bois avec remplissage",
	[models.enveloppe.mur.Materiau.bois_rondin]: "Bois rondin",
	[models.enveloppe.mur.Materiau.brique_pleine_simple]: "Brique pleine simple",
	[models.enveloppe.mur.Materiau.brique_pleine_double_avec_lame_air]:
		"Brique pleine double avec lame d'air",
	[models.enveloppe.mur.Materiau.brique_creuse]: "Brique creuse",
	[models.enveloppe.mur.Materiau.bloc_beton_plein]: "Bloc béton plein",
	[models.enveloppe.mur.Materiau.bloc_beton_creux]: "Bloc béton creux",
	[models.enveloppe.mur.Materiau.beton_banche]: "Béton banché",
	[models.enveloppe.mur.Materiau.beton_machefer]: "Béton mâchefer",
	[models.enveloppe.mur.Materiau.brique_terre_cuite_alveolaire]:
		"Brique terre cuite alvéolaire",
	[models.enveloppe.mur.Materiau
		.sandwich_beton_isolant_beton_sans_isolation_rapportee]:
		"Mur sandwich béton isolant et béton sans isolation rapportée",
	[models.enveloppe.mur.Materiau.cloison_platre]: "Cloison de plâtre",
	[models.enveloppe.mur.Materiau.ossature_bois_sans_remplissage]:
		"Ossature bois sans remplissage",
	[models.enveloppe.mur.Materiau.ossature_bois_avec_remplissage_tout_venant]:
		"Ossature bois avec remplissage tout-venant",
	[models.enveloppe.mur.Materiau.ossature_bois_avec_remplissage_isolant]:
		"Ossature bois avec remplissage isolant",
	[models.enveloppe.mur.Materiau.beton_cellulaire]: "Béton cellulaire",
	[models.enveloppe.mur.Materiau.autres]: "Autres",
};

MAP["enveloppe:mur:doublage"] = {
	[models.enveloppe.mur.Doublage.sans_doublage]: "Sans doublage",
	[models.enveloppe.mur.Doublage.indetermine]:
		"Doublage rapporté de nature indéterminée",
	[models.enveloppe.mur.Doublage.lame_air_inferieur_15mm]:
		"Doublage rapporté avec lame d'air inférieure à 15mm",
	[models.enveloppe.mur.Doublage.lame_air_superieur_15mm]:
		"Doublage rapporté avec lame d'air supérieure à 15mm",
	[models.enveloppe.mur.Doublage.materiaux_connu]:
		"Doublage rapporté avec un matériau de doublage connu (plâtre, brique, bois)",
};

MAP["enveloppe:plancher-bas:type"] = {
	[models.enveloppe.plancherBas.TypePlancherBas
		.plancher_avec_ou_sans_remplissage]: "Plancher avec ou sans remplissage",
	[models.enveloppe.plancherBas.TypePlancherBas
		.plancher_entre_solives_metalliques]: "Plancher entre solives métalliques",
	[models.enveloppe.plancherBas.TypePlancherBas.plancher_entre_solives_bois]:
		"Plancher entre solives bois",
	[models.enveloppe.plancherBas.TypePlancherBas
		.plancher_bois_sur_solives_metalliques]:
		"Plancher bois sur solives métalliques",
	[models.enveloppe.plancherBas.TypePlancherBas.bardeaux_et_remplissage]:
		"Bardeaux et remplissage",
	[models.enveloppe.plancherBas.TypePlancherBas
		.voutains_sur_solives_metalliques]: "Voûtains sur solives métalliques",
	[models.enveloppe.plancherBas.TypePlancherBas.voutains_briques_ou_moellons]:
		"Voûtains en briques ou moellons",
	[models.enveloppe.plancherBas.TypePlancherBas.dalle_beton]: "Dalle béton",
	[models.enveloppe.plancherBas.TypePlancherBas.plancher_bois_sur_solives_bois]:
		"Plancher bois sur solives bois",
	[models.enveloppe.plancherBas.TypePlancherBas
		.plancher_lourd_type_entrevous_terre_cuite_ou_poutrelles_beton]:
		"Plancher lourd type entrevous terre cuite ou poutrelles béton",
	[models.enveloppe.plancherBas.TypePlancherBas.plancher_entrevous_isolant]:
		"Plancher entrevous isolant",
};

MAP["enveloppe:plancher-haut:configuration"] = {
	[models.enveloppe.plancherHaut.Configuration.plancher]: "Plancher",
	[models.enveloppe.plancherHaut.Configuration.rampants]: "Rampants",
	[models.enveloppe.plancherHaut.Configuration.terrasse]: "Toiture-terrasse",
};

MAP["enveloppe:plancher-haut:type"] = {
	[models.enveloppe.plancherHaut.TypePlancherHaut
		.plafond_avec_ou_sans_remplissage]: "Plafond avec ou sans remplissage",
	[models.enveloppe.plancherHaut.TypePlancherHaut
		.plafond_entre_solives_metalliques]: "Plafond entre solives métalliques",
	[models.enveloppe.plancherHaut.TypePlancherHaut.plafond_entre_solives_bois]:
		"Plafond entre solives bois",
	[models.enveloppe.plancherHaut.TypePlancherHaut
		.plafond_bois_sur_solives_metalliques]:
		"Plafond bois sur solives métalliques",
	[models.enveloppe.plancherHaut.TypePlancherHaut
		.plafond_bois_sous_solives_metalliques]:
		"Plafond bois sous solives métalliques",
	[models.enveloppe.plancherHaut.TypePlancherHaut.bardeaux_et_remplissage]:
		"Bardeaux et remplissage",
	[models.enveloppe.plancherHaut.TypePlancherHaut
		.plafond_bois_sur_solives_bois]: "Plafond bois sur solives bois",
	[models.enveloppe.plancherHaut.TypePlancherHaut
		.plafond_bois_sous_solives_bois]: "Plafond bois sous solives bois",
	[models.enveloppe.plancherHaut.TypePlancherHaut.dalle_beton]: "Dalle béton",
	[models.enveloppe.plancherHaut.TypePlancherHaut.plafond_lourd]:
		"Plafond lourd",
	[models.enveloppe.plancherHaut.TypePlancherHaut
		.combles_amenages_sous_rampant]: "Combles aménagés sous rampant",
	[models.enveloppe.plancherHaut.TypePlancherHaut.toiture_chaume]:
		"Toiture chaume",
	[models.enveloppe.plancherHaut.TypePlancherHaut.plafond_patre]:
		"Plafond plâtre",
	[models.enveloppe.plancherHaut.TypePlancherHaut.bac_acier]: "Bac acier",
};

MAP["enveloppe:pont-thermique:type"] = {
	[models.enveloppe.pontThermique.TypePontThermique.plancher_bas_mur]:
		"Plancher bas / Mur",
	[models.enveloppe.pontThermique.TypePontThermique.plancher_haut_mur]:
		"Plancher haut / Mur",
	[models.enveloppe.pontThermique.TypePontThermique.refend_mur]: "Refend / Mur",
	[models.enveloppe.pontThermique.TypePontThermique.plancher_intermediaire_mur]:
		"Plancher intermédiaire / Mur",
	[models.enveloppe.pontThermique.TypePontThermique.baie_mur]: "Baie / Mur",
	[models.enveloppe.pontThermique.TypePontThermique.porte_mur]: "Porte / Mur",
	[models.enveloppe.pontThermique.TypePontThermique.autre]: "Autre",
};

MAP["enveloppe:baie:type"] = {
	[models.enveloppe.baie.TypeBaie.brique_verre_pleine]:
		"Brique de verre pleine",
	[models.enveloppe.baie.TypeBaie.brique_verre_creuse]:
		"Brique de verre creuse",
	[models.enveloppe.baie.TypeBaie.polycarbonate]: "Polycarbonate",
	[models.enveloppe.baie.TypeBaie.fenetre_battante]: "Fenêtre battante",
	[models.enveloppe.baie.TypeBaie.fenetre_coulissante]: "Fenêtre coulissante",
	[models.enveloppe.baie.TypeBaie.porte_fenetre_coulissante]:
		"Porte-fenêtre coulissante",
	[models.enveloppe.baie.TypeBaie.porte_fenetre_battante]:
		"Porte-fenêtre battante",
};

MAP["enveloppe:baie:nature-lame-air"] = {
	[models.enveloppe.baie.NatureLameAir.air]: "Air",
	[models.enveloppe.baie.NatureLameAir.argon]: "Argon",
	[models.enveloppe.baie.NatureLameAir.krypton]: "Krypton",
};

MAP["enveloppe:baie:type-survitrage"] = {
	[models.enveloppe.baie.TypeSurvitrage.survitrage_simple]: "Survitrage simple",
	[models.enveloppe.baie.TypeSurvitrage.survitrage_fe]:
		"Survitrage à faible emissivité",
};

MAP["enveloppe:baie:type-fermeture"] = {
	[models.enveloppe.baie.TypeFermeture.sans_fermeture]: "Sans fermeture",
	[models.enveloppe.baie.TypeFermeture.jalousie_accordeon]:
		"Jalousie et accordéon",
	[models.enveloppe.baie.TypeFermeture.fermeture_lames_orientables]:
		"Fermeture à lames orientables",
	[models.enveloppe.baie.TypeFermeture.venitiens_exterieurs_metal]:
		"Vénitiens extérieurs en métal",
	[models.enveloppe.baie.TypeFermeture.volet_battant_avec_ajours_fixes]:
		"Volet battant avec ajours fixes",
	[models.enveloppe.baie.TypeFermeture.persiennes_avec_ajours_fixes]:
		"Persiennes avec ajours fixes",
	[models.enveloppe.baie.TypeFermeture.fermeture_sans_ajours]:
		"Fermeture sans ajours",
	[models.enveloppe.baie.TypeFermeture.volets_roulants_aluminium]:
		"Volets roulants en aluminium",
	[models.enveloppe.baie.TypeFermeture
		.volets_roulants_pvc_bois_epaisseur_lte_12mm]:
		"Volets roulants PVC ou bois - Épaisseur inférieure ou égale à 12mm",
	[models.enveloppe.baie.TypeFermeture
		.volets_roulants_pvc_bois_epaisseur_gt_12mm]:
		"Volets roulants PVC ou bois - Épaisseur supérieure à 12mm",
	[models.enveloppe.baie.TypeFermeture
		.persienne_coulissante_epaisseur_lte_22mm]:
		"Persienne coulissante - Épaisseur inférieure ou égale à 22mm",
	[models.enveloppe.baie.TypeFermeture.persienne_coulissante_epaisseur_gt_22mm]:
		"Persienne coulissante - Épaisseur supérieure à 22mm",
	[models.enveloppe.baie.TypeFermeture
		.volet_battant_pvc_bois_epaisseur_lte_22mm]:
		"Volet battant PVC ou bois - Épaisseur inférieure ou égale à 22mm",
	[models.enveloppe.baie.TypeFermeture
		.volet_battant_pvc_bois_epaisseur_gt_22mm]:
		"Volet battant PVC ou bois - Épaisseur supérieure à 22mm",
	[models.enveloppe.baie.TypeFermeture.fermeture_isolee_sans_ajours]:
		"Fermeture isolée sans ajours",
};

MAP["enveloppe:masque:type"] = {
	[models.enveloppe.masque.TypeMasque.homogene]: "Masque lointain homogène",
	[models.enveloppe.masque.TypeMasque.non_homogene]:
		"Masque lointain non homogène",
	[models.enveloppe.masque.TypeMasque.fond_balcon]: "Fond de balcon",
	[models.enveloppe.masque.TypeMasque.fond_et_flanc_loggias]:
		"Fond et flanc de loggias",
	[models.enveloppe.masque.TypeMasque.balcon_ou_auvent]: "Balcon ou auvent",
	[models.enveloppe.masque.TypeMasque.paroi_laterale_sans_obstacle_au_sud]:
		"Paroi latérale sans obstacle au sud",
	[models.enveloppe.masque.TypeMasque.paroi_laterale_avec_obstacle_au_sud]:
		"Paroi latérale avec obstacle au sud",
};

MAP["enveloppe:masque:secteur-orientation"] = {
	[models.enveloppe.masque.SecteurOrientation.lateral]: "Secteur latéral",
	[models.enveloppe.masque.SecteurOrientation.lateral_sud]:
		"Secteur latéral vers le sud",
	[models.enveloppe.masque.SecteurOrientation.central]: "Secteur central",
	[models.enveloppe.masque.SecteurOrientation.central_sud]:
		"Secteur central vers le sud",
};

MAP["enveloppe:local-non-chauffe:type"] = {
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe.garage]: "Garage",
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe.cellier]: "Cellier",
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe.espace_tampon_solarise]:
		"Espace tampon solarisé",
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe
		.comble_fortement_ventile]: "Comble fortement ventilé",
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe
		.comble_faiblement_ventile]: "Comble faiblement ventilé",
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe
		.comble_tres_faiblement_ventile]: "Comble très faiblement ventilé",
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe
		.circulation_sans_ouverture_exterieure]:
		"Circulation sans ouverture extérieure",
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe
		.circulation_avec_ouverture_exterieure]:
		"Circulation avec ouverture extérieure",
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe
		.circulation_avec_bouche_ou_gaine_desenfumage_ouverte]:
		"Circulation avec bouche ou gaine de désenfumage ouverte",
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe
		.hall_entree_avec_fermeture_automatique]:
		"Hall d'entrée avec fermeture automatique",
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe
		.hall_entree_sans_fermeture_automatique]:
		"Hall d'entrée sans fermeture automatique",
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe.garage_collectif]:
		"Garage collectif",
	[models.enveloppe.localNonChauffe.TypeLocalNonChauffe.autres]: "Autres",
};

export class Enum extends HTMLElement {
	static observedAttributes = ["name", "value"];

	connectedCallback() {
		this.render();
	}
	attributeChangedCallback() {
		if (this.isConnected) this.render();
	}

	private render() {
		const name = this.getAttribute("name");
		const value = this.getAttribute("value");

		if (name === null || value === null) {
			this.textContent = "";
			return;
		}

		const keyMap = MAP[name];

		if (!keyMap) {
			console.warn(`Enum component: no mapping found for key "${name}"`);
			this.textContent = "";
			return;
		}
		if (value === "null" || value === "undefined" || value === "") {
			this.textContent = "-";
			return;
		}
		const valueMap = keyMap[value];
		if (!valueMap) {
			console.warn(
				`Enum component: no mapping found for value "${value}" in key "${name}"`,
			);
			this.textContent = "";
			return;
		}
		this.textContent = valueMap;
	}
}

define("enum", Enum);
