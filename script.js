const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

if (document.body.classList.contains("document-page") && mainNav) {
  // En-tête des pages annexes : seulement le retour et le contact ; les autres pages sont dans le pied de page.
  mainNav.querySelectorAll("a").forEach((link) => {
    if (!link.matches('a[href="../"], a.nav-cta')) link.remove();
  });
  let backLink = mainNav.querySelector('a[href="../"]');
  if (!backLink) {
    backLink = document.createElement("a");
    backLink.href = "../";
    mainNav.prepend(backLink);
  }
  const cta = mainNav.querySelector("a.nav-cta");
  if (cta) cta.innerHTML = 'Contact <span aria-hidden="true">↗</span>';
  backLink.className = "back-home-link";
  backLink.innerHTML = '<span aria-hidden="true">←</span> Retour page principale';

  const annexNames = {
    portfolio: "Portfolio terrain",
    "expertises-geotechniques": "Expertises",
    "missions-geotechniques": "Missions G1 à G5",
    "loi-elan": "Loi ELAN",
    "mentions-legales": "Mentions légales",
    confidentialite: "Confidentialité",
  };
  const annexSlug = window.location.pathname.split("/").filter(Boolean).filter((part) => part in annexNames).pop();
  const headerInner = document.querySelector(".header-inner");
  if (headerInner) {
    let context = headerInner.querySelector(".page-context");
    if (!context) {
      context = document.createElement("span");
      context.className = "page-context";
      headerInner.append(context);
    }
    context.textContent = annexSlug ? `Page annexe : ${annexNames[annexSlug]}` : "Page annexe";
  }

  if (annexSlug) {
    const footerNav = document.querySelector(".document-footer nav");
    if (footerNav) {
      const currentLink = footerNav.querySelector(`a[href="../${annexSlug}/"]`);
      if (currentLink) currentLink.remove();
    }
  }
}

const searchDestinations = [
  { title: "Terrain à vendre : étude G1 et loi ÉLAN", description: "Obligations, argiles et étude préalable.", path: "loi-elan/#obligations", keywords: "terrain vendre vends vente vendeur acheteur loi elan argile sécheresse retrait gonflement g1 étude préalable" },
  { title: "Mission G1 : étude géotechnique préalable", description: "Comprendre le terrain avant de définir un projet.", path: "missions-geotechniques/#g1", keywords: "terrain vendre vends vente g1 es pgc préalable loi elan" },
  { title: "Mission G2 : conception et fondations", description: "Adapter les fondations à votre projet de construction.", path: "missions-geotechniques/#g2", keywords: "construction construire construis maison extension agrandir agrandis piscine fondation g2 avp pro dimensionnement" },
  { title: "Missions G3 et G4 : travaux", description: "Suivi et supervision géotechniques en phase chantier.", path: "missions-geotechniques/#g3g4", keywords: "chantier travaux g3 g4 exécution supervision suivi" },
  { title: "Mission G5 : fissures et désordres", description: "Diagnostic géotechnique ciblé d’un ouvrage ou d’un terrain.", path: "missions-geotechniques/#g5", keywords: "fissures tassement mouvement désordre diagnostic g5 sécheresse sinistre" },
  { title: "Norme NF P 94-500", description: "Comprendre le cadre des missions géotechniques.", path: "missions-geotechniques/#comprendre", keywords: "norme nfp 94 500 missions g1 g2 g3 g4 g5 géotechnique ingénierie" },
  { title: "Sols et fondations", description: "Ingénierie géotechnique et adaptation au terrain.", path: "expertises-geotechniques/#ingenierie", keywords: "sols fondations ingénierie géotechnique soutènement talus" },
  { title: "Géologie et sous-sol", description: "Comprendre les formations géologiques du site.", path: "expertises-geotechniques/#geologie", keywords: "géologie sous sol formations carte géologique" },
  { title: "Sondages et forages", description: "Reconnaissances et investigations géotechniques.", path: "expertises-geotechniques/#sondages", keywords: "sondage forage carottage pénétromètre pressiomètre investigations" },
  { title: "Essais et laboratoire géotechnique", description: "Caractérisation des sols et essais en laboratoire.", path: "expertises-geotechniques/#essais", keywords: "essai laboratoire proctor cbr granulométrie atterberg caractérisation" },
  { title: "Eau et hydrogéologie", description: "Nappe, infiltration, piézomètre et pompage.", path: "expertises-geotechniques/#hydrogeologie", keywords: "eau problème probleme nappe hydrogéologie humidité infiltration ruissellement piézomètre pompage perméabilité lefranc nasberg porchet" },
  { title: "Sites et sols pollués (SSP)", description: "Diagnostic des sols, remblais et eaux souterraines.", path: "expertises-geotechniques/#ssp", keywords: "pollution pollué industriel ssp environnement remblais hydrocarbures btex métaux" },
  { title: "Chantiers et photographies", description: "Voir les interventions et moyens de reconnaissance.", path: "expertises-geotechniques/#chantiers", keywords: "chantier photographie portfolio forage digue travaux terrain" },
  { title: "Agences et secteurs d’intervention", description: "Toulon, Aix-en-Provence et Toulouse.", path: "#agence", keywords: "agence toulon garde aix en provence toulouse adresse secteur var provence occitanie" },
  { title: "Références techniques", description: "Normes, données publiques et engagements.", path: "#reperes", keywords: "référence eurocode 7 brgm géorisques opqibi assurance" },
  { title: "FAQ : vendre un terrain et étude de sol", description: "Réponses sur la vente, les obligations et la G1.", path: "#faq-terrain", keywords: "question réponse terrain vente étude sol obligatoire elan" },
  { title: "FAQ : différence entre G1 et G2", description: "Quelle mission correspond à votre projet ?", path: "#faq-g1-g2", keywords: "différence g1 g2 mission préalable conception" },
  { title: "FAQ : eau souterraine et essais", description: "Quand étudier une nappe ou la perméabilité ?", path: "#faq-eau", keywords: "eau problème probleme nappe essais pompage piézomètre hydrogéologie" },
  { title: "FAQ : prix et délais d’une étude", description: "Les facteurs qui déterminent le devis et le calendrier.", path: "#faq-cout", keywords: "prix coût coute combien tarif devis délai durée étude sol" },
  { title: "FAQ : fissures après une sécheresse", description: "À qui s’adresser et quel diagnostic envisager ?", path: "#faq-fissures", keywords: "fissures sécheresse sinistre tassement diagnostic g5" },
  { title: "FAQ : sondages et prélèvements", description: "Préparer les investigations sur votre terrain.", path: "#faq-sondages", keywords: "sondage prélèvement forage carotte chantier" },
  { title: "FAQ : sites industriels et pollution", description: "Étudier un ancien site industriel ou des remblais.", path: "#faq-pollution", keywords: "pollution site industriel remblais ssp" },
  { title: "Parler de votre projet", description: "Nous transmettre les informations utiles à votre demande.", path: "#contact", keywords: "contact devis projet téléphone email parler demande" },
  { title: "Loi ÉLAN : préparer les informations du terrain", description: "Commune, parcelle, plans et études déjà disponibles.", path: "loi-elan/#preparer", keywords: "loi elan préparer cadastral commune plan documents parcelle" },
  { title: "Confidentialité et données personnelles", description: "Traitement des demandes, droits et cookies.", path: "confidentialite/#contenu", keywords: "confidentialité données personnelles rgpd droits cookies traceurs" },
  { title: "Mentions légales", description: "Éditeur, hébergement et informations du site.", path: "mentions-legales/#contenu", keywords: "mentions légales éditeur hébergement responsabilité" },
  { title: "Portfolio terrain", description: "Parcourir les photographies des chantiers.", path: "portfolio/", keywords: "portfolio galerie images photos chantiers" }
];

const normalizeSearchText = (value) => String(value)
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, " ")
  .trim();
const searchStopWords = new Set(["les", "des", "une", "un", "pour", "avec", "mon", "ma", "mes", "je", "est", "que", "ou", "ai", "suis", "la", "le", "du", "dans", "sur", "sous", "de", "en", "au", "aux", "par", "notre", "nos", "votre", "vos", "apres", "quand", "comment", "quel", "quelle", "quels", "quelles", "quoi", "faire", "sont"]);

const searchHeader = document.querySelector(".header-inner");
const searchHomeUrl = new URL(document.body.classList.contains("document-page") ? "../" : "./", document.baseURI);
if (searchHeader && mainNav) {
  const searchWidget = document.createElement("div");
  searchWidget.className = "site-search";

  const searchToggle = document.createElement("button");
  searchToggle.className = "site-search-toggle";
  searchToggle.type = "button";
  searchToggle.setAttribute("aria-label", "Ouvrir la recherche");
  searchToggle.setAttribute("aria-expanded", "false");
  searchToggle.setAttribute("aria-controls", "site-search-panel");
  searchToggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg>';

  const searchPanel = document.createElement("div");
  searchPanel.className = "site-search-panel";
  searchPanel.id = "site-search-panel";
  searchPanel.hidden = true;

  const searchForm = document.createElement("form");
  searchForm.className = "site-search-form";
  searchForm.setAttribute("role", "search");

  const searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.name = "q";
  searchInput.placeholder = "Rechercher un sujet";
  searchInput.setAttribute("aria-label", "Rechercher sur le site");
  searchInput.setAttribute("aria-controls", "site-search-results");
  searchInput.setAttribute("aria-expanded", "false");
  searchInput.autocomplete = "off";

  const searchIcon = document.createElement("span");
  searchIcon.className = "site-search-icon";
  searchIcon.setAttribute("aria-hidden", "true");
  searchIcon.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg>';

  const searchResults = document.createElement("ul");
  searchResults.className = "site-search-results";
  searchResults.id = "site-search-results";
  searchResults.setAttribute("aria-label", "Résultats de recherche");
  searchResults.hidden = true;

  const searchStatus = document.createElement("p");
  searchStatus.className = "site-search-status";
  searchStatus.setAttribute("role", "status");
  searchStatus.setAttribute("aria-live", "polite");

  searchForm.append(searchIcon, searchInput);
  searchPanel.append(searchForm, searchResults, searchStatus);
  searchWidget.append(searchToggle, searchPanel);
  mainNav.after(searchWidget);

  const closeSearch = () => {
    searchPanel.hidden = true;
    searchToggle.setAttribute("aria-expanded", "false");
    searchToggle.setAttribute("aria-label", "Ouvrir la recherche");
    searchInput.setAttribute("aria-expanded", "false");
  };

  const navigateToSearchResult = (link) => {
    const destination = new URL(link.href);
    if (destination.pathname === window.location.pathname && destination.hash) {
      const targetId = destination.hash.slice(1);
      const target = document.getElementById(targetId);
      revealSecondarySection(target);
    }
    closeSearch();
    if (menuToggle && mainNav) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Ouvrir le menu");
      mainNav.classList.remove("is-open");
    }
  };

  const renderSearchResults = () => {
    searchResults.replaceChildren();
    const tokens = normalizeSearchText(searchInput.value)
      .split(" ")
      .filter((token) => token.length > 1 && !searchStopWords.has(token));
    if (!tokens.length) {
      searchResults.hidden = true;
      searchInput.setAttribute("aria-expanded", "false");
      searchStatus.textContent = "";
      return;
    }

    const matches = searchDestinations
      .map((item) => {
        const title = normalizeSearchText(item.title);
        const searchableText = normalizeSearchText(`${item.title} ${item.description} ${item.keywords}`);
        if (!tokens.every((token) => searchableText.includes(token))) return null;
        const score = tokens.reduce((total, token) => total + (title.includes(token) ? 2 : 1), 0);
        return { item, score };
      })
      .filter(Boolean)
      .sort((first, second) => second.score - first.score || first.item.title.localeCompare(second.item.title, "fr"))
      .slice(0, 6);

    searchResults.hidden = matches.length === 0;
    searchInput.setAttribute("aria-expanded", String(matches.length > 0));
    searchStatus.textContent = matches.length
      ? `${matches.length} résultat${matches.length > 1 ? "s" : ""}.`
      : "Aucun résultat. Essayez un autre terme, comme « G2 », « eau » ou « fissures ».";

    matches.forEach(({ item }) => {
      const listItem = document.createElement("li");
      const link = document.createElement("a");
      const title = document.createElement("strong");
      const description = document.createElement("span");
      title.textContent = item.title;
      description.textContent = item.description;
      link.href = new URL(item.path, searchHomeUrl).href;
      link.append(title, description);
      link.addEventListener("click", () => navigateToSearchResult(link));
      listItem.append(link);
      searchResults.append(listItem);
    });
  };

  searchToggle.addEventListener("click", () => {
    const isOpen = searchToggle.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeSearch();
      return;
    }
    searchPanel.hidden = false;
    searchToggle.setAttribute("aria-expanded", "true");
    searchToggle.setAttribute("aria-label", "Fermer la recherche");
    renderSearchResults();
    searchInput.focus();
  });
  searchInput.addEventListener("input", renderSearchResults);
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const firstResult = searchResults.querySelector("a");
    if (firstResult instanceof HTMLAnchorElement) firstResult.click();
    else renderSearchResults();
  });
  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      const firstResult = searchResults.querySelector("a");
      if (firstResult instanceof HTMLAnchorElement) {
        event.preventDefault();
        firstResult.focus();
      }
    }
  });
  searchPanel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeSearch();
      searchToggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (event.target instanceof Node && !searchWidget.contains(event.target)) closeSearch();
  });
}

const sectionNav = document.querySelectorAll('.main-nav a[href^="#"]');
const observedSections = [...sectionNav]
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter((section) => section instanceof HTMLElement);
if ("IntersectionObserver" in window && observedSections.length) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const link = document.querySelector(`.main-nav a[href="#${entry.target.id}"]`);
      if (link && entry.isIntersecting) link.setAttribute("aria-current", "location");
      else if (link) link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-25% 0px -65% 0px", threshold: 0 });
  observedSections.forEach((section) => sectionObserver.observe(section));
}
const contentMain = document.querySelector("main#contenu");
const secondarySectionToggles = [
  ["secondary-toggle-faq", "faq", "la FAQ"],
  ["secondary-toggle-reperes", "reperes", "les références techniques"]
];

function revealSecondarySection(target) {
  const section = target?.closest("#faq, #reperes");
  if (!section || section.classList.contains("secondary-section-open")) return false;
  document.querySelector(`#secondary-toggle-${section.id}`)?.click();
  return section.classList.contains("secondary-section-open");
}

const portfolioCallout = document.querySelector(".portfolio-callout");
document.querySelector(".situation-explorer")?.after(portfolioCallout);

secondarySectionToggles.forEach(([buttonId, sectionId, label]) => {
  const button = document.querySelector(`#${buttonId}`);
  const section = document.querySelector(`#${sectionId}`);
  if (!button || !section) return;
  const toggleItem = button.closest(".secondary-toggle-item");
  if (toggleItem) toggleItem.after(section);
  button.addEventListener("click", () => {
    const isOpen = section.classList.toggle("secondary-section-open");
    button.setAttribute("aria-expanded", String(isOpen));
    button.setAttribute("aria-label", `${isOpen ? "Replier" : "Afficher"} ${label}`);
  });
});

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link instanceof HTMLAnchorElement) {
    revealSecondarySection(document.getElementById(link.hash.slice(1)));
  }
});

if (!document.body.classList.contains("document-page") && window.location.hash) {
  const target = document.getElementById(window.location.hash.slice(1));
  if (revealSecondarySection(target)) {
    window.requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  }
}

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Ouvrir le menu" : "Fermer le menu");
    mainNav.classList.toggle("is-open", !isOpen);
  });

  mainNav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Ouvrir le menu");
      mainNav.classList.remove("is-open");
    }
  });
}

const situations = {
  terrain: {
    kicker: "Mission type G1",
    title: "Terrain à bâtir : vérifier la G1 avant la vente",
    description: "Dans les zones exposées au retrait-gonflement des argiles, la loi ÉLAN peut imposer au vendeur d’un terrain constructible non bâti de fournir une étude géotechnique préalable. La G1 identifie le contexte du site et les principes généraux d’adaptation au sol, sans dimensionner les fondations d’un projet défini.",
    secondaryDescription: "La mission G1 comprend notamment une étude de site (G1 ES) et, selon le besoin, des principes généraux de construction (G1 PGC). Vérifiez le zonage de votre parcelle sur Géorisques.",
    linkText: "Lire le guide Loi ELAN et G1",
    linkHref: "loi-elan/"
  },
  hydrogeologie: {
    kicker: "Expertise hydrogéologique",
    title: "Je rencontre un problème d’eau sur le terrain",
    description: "Nappe proche, infiltration lente, ruissellement, source ou humidité persistante : une étude hydrogéologique aide à comprendre les circulations d’eau et leurs effets sur les terrassements, les fondations et les ouvrages.",
    secondaryDescription: "Les investigations peuvent comprendre un suivi piézométrique, des essais de perméabilité de type Lefranc, Nasberg ou Porchet, ainsi qu’un essai de pompage selon la question posée.",
    linkText: "Voir l’expertise hydrogéologique",
    linkHref: "expertises-geotechniques/#hydrogeologie"
  },
  pollution: {
    kicker: "Expertise sites et sols pollués",
    title: "Mon terrain est potentiellement pollué",
    description: "Un ancien site industriel, une activité passée, des remblais ou une cuve peuvent justifier une démarche sites et sols pollués (SSP). L’objectif est de caractériser les sols, les eaux souterraines et, si nécessaire, les gaz du sol au regard de l’usage projeté.",
    secondaryDescription: "La démarche s’appuie sur l’historique du site, les observations, les prélèvements et les analyses ciblées : hydrocarbures, BTEX, métaux ou composés volatils.",
    linkText: "Voir l’expertise SSP",
    linkHref: "expertises-geotechniques/#ssp"
  },
  construction: {
    kicker: "Mission type G2",
    title: "Concevoir des fondations adaptées à votre sol",
    description: "Une maison, une extension ou une piscine transmet des charges au terrain. La G2 traduit les caractéristiques du sol en choix de conception : fondations, terrassements, soutènements, talus et gestion des eaux.",
    secondaryDescription: "Selon l’avancement du projet, la G2 peut comprendre une phase AVP, PRO, puis DCE/ACT. Elle complète la G1 et s’adapte à un projet de construction précis.",
    linkText: "Comprendre la mission G2",
    linkHref: "missions-geotechniques/#g2"
  },
  desordres: {
    kicker: "Mission type G5",
    title: "Comprendre l'origine d'un désordre",
    description: "Des fissures, tassements ou mouvements peuvent avoir plusieurs causes : sécheresse, fuite, fondations, remblais ou végétation. Une mission G5 cible la difficulté géotechnique et aide à établir des préconisations adaptées.",
    secondaryDescription: "Conservez les photos datées, les dates d’apparition et les éventuels arrêtés de catastrophe naturelle. La G5 ne remplace ni un diagnostic structurel ni les démarches auprès de l’assureur.",
    linkText: "Voir la mission de diagnostic G5",
    linkHref: "missions-geotechniques/#g5"
  },
  professionnel: {
    kicker: "Mission type G3 / G4",
    title: "Un interlocuteur technique aux étapes clés du projet.",
    description: "Pendant les travaux, les missions G3 et G4 permettent de confronter les solutions de conception aux conditions réellement rencontrées sur le terrain et de sécuriser les étapes géotechniques clés.",
    secondaryDescription: "La G3 correspond à l’étude et au suivi géotechniques d’exécution ; la G4 correspond à la supervision pour le maître d’ouvrage, selon le cadre contractuel et la norme NF P 94-500.",
    linkText: "Voir les missions G3 et G4",
    linkHref: "missions-geotechniques/#g3g4"
  }
};

const situationButtons = document.querySelectorAll(".situation-option");
const situationDescription = document.querySelector("#situation-description");
let secondaryDescription = null;
if (situationDescription) {
  secondaryDescription = document.createElement("p");
  secondaryDescription.className = "situation-secondary-description";
  secondaryDescription.style.cssText = "margin: 0.35rem 0 1.5rem; padding: 0.75rem 1rem; border-left: 3px solid #c78b4b; background: #f3f0e9; font-family: Georgia, serif; font-size: 0.92em; line-height: 1.6;";
  situationDescription.insertAdjacentElement("afterend", secondaryDescription);
}

if (situationButtons.length) {
  situationButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const situation = situations[button.dataset.situation];
      if (!situation) return;
      situationButtons.forEach((option) => {
        const selected = option === button;
        option.classList.toggle("is-active", selected);
        option.setAttribute("aria-pressed", String(selected));
      });
      document.querySelector("#situation-kicker").textContent = situation.kicker;
      document.querySelector("#situation-title").textContent = situation.title;
      situationDescription.textContent = situation.description;
       if (secondaryDescription) secondaryDescription.textContent = situation.secondaryDescription;
       const situationLink = document.querySelector("#situation-link");
       if (situationLink) {
         situationLink.textContent = `${situation.linkText} ↗`;
         situationLink.setAttribute("href", situation.linkHref);
       }
    });
  });

  const initialSituation = situations[document.querySelector(".situation-option.is-active")?.dataset.situation] || situations.terrain;
  if (situationDescription) situationDescription.textContent = initialSituation.description;
  if (secondaryDescription) secondaryDescription.textContent = initialSituation.secondaryDescription;
  const situationLink = document.querySelector("#situation-link");
  if (situationLink) {
    situationLink.textContent = `${initialSituation.linkText} ↗`;
    situationLink.setAttribute("href", initialSituation.linkHref);
  }
}

// Keep office addresses, service areas and map positions together for easy updates.
const agencyLocations = {
  "la-garde": {
    name: "Toulon",
    department: "83",
    region: "VAR · PROVENCE-ALPES-CÔTE D’AZUR",
    address: "42 Av. Irène et Jean Frédéric Joliot Curie, 83130 La Garde, France",
    area: "Toulon, Nice, St. Tropez, littoral méditerranéen et Corse",
    tel: "04 94 27 87 40",
    email: "contact@geoterria.com",
    lat: 43.1416,
    lng: 6.0381
  },
  eguilles: {
    name: "Aix-en-Provence",
    department: "13",
    region: "BOUCHES-DU-RHÔNE · PROVENCE-ALPES-CÔTE D’AZUR",
    address: "320 rue Topaze Z.I Les Jalassières, 13510 EGUILLES, France",
    area: "Aix, Marseille, Provence, vallée du Rhône et jusqu’à Lyon",
    tel: "04 42 26 14 15",
    email: "contact.eguilles@geoterria.com",
    lat: 43.5477,
    lng: 5.3585
  },
  toulouse: {
    name: "Toulouse",
    department: "31",
    region: "HAUTE-GARONNE · OCCITANIE",
    address: "24 Bd du libre Échange, 31650 Saint-Orens-de-Gameville, France",
    area: "Toulouse, Occitanie, Bordeaux et façade Atlantique",
    tel: "05 62 27 12 82",
    email: " kfagot@geoterria.com",
    lat: 43.5651,
    lng: 1.5268
  }
};

// Department codes grouped by agency. The selected agency is the only one highlighted.
const coverageDepartments = {
  "la-garde": ["04", "05", "06", "83", "2A", "2B"],
  eguilles: ["07", "13", "26", "30", "43", "69", "84"],
  toulouse: ["09", "11", "12", "16", "19", "24", "31", "32", "33", "46", "47", "48", "65", "66", "81", "82", "87", "40", "64"]
};

const coverageStyles = {
  "la-garde": { color: "#3f8a73", fillColor: "#60aa91" },
  eguilles: { color: "#a86d48", fillColor: "#c48a62" },
  toulouse: { color: "#4d78a0", fillColor: "#6b99c1" }
};

let showCoverageForOffice = () => {};

const officeButtons = document.querySelectorAll(".office-pin");
const contactLink = (scheme, value) => {
  const text = value.trim();
  const link = document.createElement("a");
  link.textContent = text;
  link.href = scheme === "tel" ? `tel:+33${text.replace(/\D/g, "").replace(/^0/, "")}` : `mailto:${text}`;
  return link;
};
if (officeButtons.length) {
  officeButtons.forEach((button) => {
    const office = agencyLocations[button.dataset.office];
    button.addEventListener("click", () => {
      const selectedOffice = agencyLocations[button.dataset.office];
      if (!selectedOffice) return;
      officeButtons.forEach((pin) => {
        const selected = pin === button;
        pin.setAttribute("aria-pressed", String(selected));
        pin.classList.toggle("is-active", selected);
      });
      document.querySelector("#office-region").textContent = selectedOffice.region;
      document.querySelector("#office-name").textContent = selectedOffice.name;
      document.querySelector("#office-address").textContent = selectedOffice.address;
      document.querySelector("#office-area").textContent = selectedOffice.area;
      document.querySelector("#office-tel").replaceChildren(contactLink("tel", selectedOffice.tel));
      document.querySelector("#office-email").replaceChildren(contactLink("mailto", selectedOffice.email));
      showCoverageForOffice(button.dataset.office);
    });
  });

  const initialOffice = agencyLocations[document.querySelector(".office-pin.is-active")?.dataset.office] || agencyLocations["la-garde"];
  document.querySelector("#office-region").textContent = initialOffice.region;
  document.querySelector("#office-name").textContent = initialOffice.name;
  document.querySelector("#office-address").textContent = initialOffice.address;
  document.querySelector("#office-area").textContent = initialOffice.area;
  document.querySelector("#office-tel").replaceChildren(contactLink("tel", initialOffice.tel));
  document.querySelector("#office-email").replaceChildren(contactLink("mailto", initialOffice.email));
}

if (window.L && document.querySelector("#leaflet-map")) {
  const map = L.map("leaflet-map", {
    scrollWheelZoom: true,
    zoomControl: false
  });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19
  }).addTo(map);

  const coverageLayers = {};
  showCoverageForOffice = (officeKey) => {
    Object.entries(coverageLayers).forEach(([key, layer]) => {
      if (key === officeKey) layer.addTo(map);
      else map.removeLayer(layer);
    });
  };

  const splitHerault = (feature, keepWest) => {
    const splitLongitude = 3.37;
    if (feature?.geometry?.type !== "MultiPolygon") {
      throw new Error("Géométrie inattendue pour le département 34.");
    }

    const polygons = feature.geometry.coordinates.flatMap((polygon) => {
      if (polygon.length !== 1) {
        throw new Error("Le découpage du département 34 ne prend pas en charge les polygones avec trous.");
      }
      const ring = polygon[0];
      const isInside = (point) => keepWest ? point[0] < splitLongitude : point[0] > splitLongitude;
      if (ring.some((point) => point[0] === splitLongitude)) {
        throw new Error("Un sommet du département 34 se trouve sur la limite de découpage.");
      }
      const clipped = [];
      let crossings = 0;
      for (let i = 0; i < ring.length - 1; i++) {
        const start = ring[i];
        const end = ring[i + 1];
        const startInside = isInside(start);
        const endInside = isInside(end);
        if (startInside) clipped.push(start);
        if (startInside !== endInside) {
          crossings++;
          const ratio = (splitLongitude - start[0]) / (end[0] - start[0]);
          clipped.push([splitLongitude, start[1] + ratio * (end[1] - start[1])]);
        }
      }
      if (crossings > 2) {
        throw new Error("Le contour du département 34 nécessite un découpage géométrique plus complexe.");
      }
      if (!clipped.length) return [];
      clipped.push(clipped[0]);
      return [[clipped]];
    });

    return {
      type: "Feature",
      properties: { ...feature.properties, coveragePart: keepWest ? "ouest" : "est" },
      geometry: { type: "MultiPolygon", coordinates: polygons }
    };
  };

  fetch("https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements.geojson")
    .then((response) => {
      if (!response.ok) throw new Error(`GeoJSON request failed: ${response.status}`);
      return response.json();
    })
    .then((geojson) => {
      let heraultWest;
      let heraultEast;
      try {
        const herault = geojson.features.find((feature) => String(feature.properties.code).toUpperCase() === "34");
        const west = splitHerault(herault, true);
        const east = splitHerault(herault, false);
        heraultWest = west;
        heraultEast = east;
      } catch (error) {
        console.warn("Impossible de découper les secteurs de l’Hérault.", error);
      }
      Object.entries(coverageDepartments).forEach(([officeKey, departmentCodes]) => {
        const style = coverageStyles[officeKey];
        const heraultPart = officeKey === "toulouse" ? "ouest" : officeKey === "eguilles" ? "est" : null;
        coverageLayers[officeKey] = L.geoJSON(geojson, {
          filter: (feature) => departmentCodes.includes(String(feature.properties.code).toUpperCase()) ||
            (heraultPart !== null && feature.properties.code === "34" && feature.properties.coveragePart === heraultPart),
          style: {
            color: style.color,
            weight: 1.2,
            fillColor: style.fillColor,
            fillOpacity: 0.48
          }
        }).bindTooltip((layer) => {
          const code = String(layer.feature?.properties?.code || "").toUpperCase();
          if (code === "34") return `Département 34 (${layer.feature.properties.coveragePart})`;
          return code ? `Département ${code}` : "Département";
        });
        if (officeKey === "toulouse" && heraultWest) coverageLayers[officeKey].addData(heraultWest);
        if (officeKey === "eguilles" && heraultEast) coverageLayers[officeKey].addData(heraultEast);
      });
      showCoverageForOffice(document.querySelector(".office-pin.is-active")?.dataset.office || "la-garde");
    })
    .catch((error) => console.warn("Impossible de charger les secteurs d’intervention.", error));

  const markers = Object.entries(agencyLocations).map(([key, office]) => {
    const marker = L.marker([office.lat, office.lng], {
      icon: L.divIcon({
        className: "office-marker-wrapper",
        html: `<span class="office-marker office-marker-${key}"></span>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      })
    }).addTo(map).bindTooltip(`Département ${office.department}`);
    marker.on("click", () => document.querySelector(`[data-office="${key}"]`)?.click());
    return marker;
  });
  map.fitBounds(L.latLngBounds([[41.2, -1.5], [46.6, 9.7]]).pad(0.04));
}

document.querySelectorAll("[data-other-target]").forEach((select) => {
  const detail = document.getElementById(select.dataset.otherTarget);
  const input = detail?.querySelector("input");
  if (!(select instanceof HTMLSelectElement) || !detail || !(input instanceof HTMLInputElement)) return;

  const updateDetail = () => {
    const showDetail = select.value === "other";
    detail.hidden = !showDetail;
    input.required = showDetail;
    if (!showDetail) input.value = "";
  };
  select.addEventListener("change", updateDetail);
  updateDetail();
});

const form = document.querySelector("#project-form");
if (form instanceof HTMLFormElement) {
  const formError = form.querySelector("#form-error");
  const formNotice = form.querySelector("#form-notice");
  const noDocuments = form.querySelector("#no-documents");
  const attachmentFiles = form.querySelector("#attachment-files");
  const attachmentsList = form.querySelector("#attachments-list");
  const addAttachment = form.querySelector("#add-attachment");
  const formStartInput = form.querySelector("#form-start");
  const billingIdentity = form.querySelector("#billing-identity");
  const billingName = form.querySelector("#billing-name");
  const billingCompany = form.querySelector("#billing-company");
  const billingChoices = form.querySelectorAll('input[name="billing_party"]');

  const sessionReady = fetch(`${form.action}?init=1`, { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error(`Initialisation du formulaire : ${response.status}`);
      return true;
    })
    .catch((error) => {
      console.error("Impossible d'initialiser le formulaire de contact.", error);
      return false;
    });

  const updateBillingIdentity = () => {
    const other = form.querySelector('input[name="billing_party"]:checked')?.value === "other";
    if (billingIdentity instanceof HTMLElement) billingIdentity.hidden = !other;
    if (billingName instanceof HTMLInputElement) {
      billingName.disabled = !other;
      billingName.required = other;
      billingName.setAttribute("aria-describedby", "form-error");
    }
    if (billingCompany instanceof HTMLInputElement) billingCompany.disabled = !other;
  };
  billingChoices.forEach((choice) => choice.addEventListener("change", updateBillingIdentity));
  updateBillingIdentity();

  // Initialiser le timestamp au chargement du formulaire
  if (formStartInput instanceof HTMLInputElement) {
    formStartInput.value = String(Math.floor(Date.now() / 1000));
  }

  const getAttachments = () => [...form.querySelectorAll('input[name="attachments[]"]')]
    .filter((input) => input instanceof HTMLInputElement);

  if (formError instanceof HTMLElement) formError.setAttribute("role", "alert");
  form.querySelectorAll("[required]").forEach((control) => control.setAttribute("aria-describedby", "form-error"));
  form.querySelectorAll("[required]").forEach((control) => control.setAttribute("aria-invalid", "false"));
  form.addEventListener("input", (event) => {
    if (event.target instanceof HTMLElement) event.target.removeAttribute("aria-invalid");
  });

  const updateAttachments = () => {
    if (noDocuments instanceof HTMLInputElement && attachmentsList instanceof HTMLElement) {
      if (attachmentFiles instanceof HTMLElement) attachmentFiles.classList.toggle("is-disabled", noDocuments.checked);
      getAttachments().forEach((input) => {
        input.disabled = noDocuments.checked;
        if (noDocuments.checked) input.value = "";
      });
      if (addAttachment instanceof HTMLButtonElement) {
        addAttachment.disabled = noDocuments.checked;
        addAttachment.hidden = noDocuments.checked || !getAttachments().every((input) => input.files?.length);
      }
    }
  };
  if (noDocuments instanceof HTMLInputElement) noDocuments.addEventListener("change", updateAttachments);
  if (attachmentsList instanceof HTMLElement) attachmentsList.addEventListener("change", updateAttachments);
  updateAttachments();

  if (addAttachment instanceof HTMLButtonElement && attachmentsList instanceof HTMLElement) {
    addAttachment.addEventListener("click", () => {
      const input = document.createElement("input");
      input.type = "file";
      input.name = "attachments[]";
      input.accept = ".pdf,.jpg,.jpeg,.png";
      input.setAttribute("aria-label", "Pièce jointe supplémentaire");
      attachmentsList.append(input);
      updateAttachments();
      input.focus();
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    formNotice.hidden = true;
    formError.textContent = "";

    const invalidControl = [...form.querySelectorAll("[required]")].find((control) => !control.checkValidity());
    if (invalidControl) {
      invalidControl.setAttribute("aria-invalid", "true");
      formError.textContent = invalidControl.type === "checkbox"
        ? "Votre accord est nécessaire pour traiter votre demande."
        : invalidControl.name === "billing_party"
          ? "Veuillez indiquer qui sera facturé."
          : "Veuillez compléter les champs obligatoires avec des informations valides.";
      invalidControl.focus();
      return;
    }

    const attachments = getAttachments();
    const hasAttachment = attachments.some((input) => input.files?.length);
    const invalidFile = attachments.find((input) => {
      const file = input.files?.[0];
      return file && !["application/pdf", "image/jpeg", "image/png"].includes(file.type);
    });
    if (invalidFile) {
      formError.textContent = "Les pièces jointes doivent être au format PDF, JPG ou PNG.";
      invalidFile.setAttribute("aria-invalid", "true");
      invalidFile.focus();
      return;
    }
    const totalSize = attachments.reduce((total, input) => total + (input.files?.[0]?.size || 0), 0);
    if (totalSize > 6 * 1024 * 1024) {
      formError.textContent = "Les pièces jointes ne doivent pas dépasser 6 Mo au total.";
      attachments[0]?.focus();
      return;
    }
    if (!noDocuments?.checked && !hasAttachment) {
      formError.textContent = "Ajoutez au moins un document ou cochez « Je n’ai pas de documents à joindre ».";
      getAttachments()[0]?.focus();
      return;
    }
    // Soumettre le formulaire avec FormData
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton instanceof HTMLButtonElement) submitButton.disabled = true;

    try {
      if (!await sessionReady) {
        formError.textContent = "Le formulaire n’a pas pu être initialisé. Actualisez la page ou contactez-nous directement.";
        return;
      }
      const formData = new FormData(form);
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        formNotice.hidden = false;
        formNotice.textContent = result.message || "Votre demande a été envoyée avec succès. Nous vous contacterons très rapidement.";
        formNotice.style.color = "#166534";
        formNotice.style.backgroundColor = "#dcfce7";
        formNotice.style.padding = "1rem";
        formNotice.style.borderRadius = "0.5rem";
        form.reset();
        getAttachments().slice(1).forEach((input) => input.remove());
        updateAttachments();
        updateBillingIdentity();
        form.querySelectorAll('[aria-invalid="true"]').forEach((control) => control.removeAttribute("aria-invalid"));
        form.querySelectorAll("[data-other-target]").forEach((select) => select.dispatchEvent(new Event("change")));
        if (formStartInput instanceof HTMLInputElement) {
          formStartInput.value = String(Math.floor(Date.now() / 1000));
        }
      } else {
        formError.textContent = result.message || "Une erreur s'est produite. Veuillez réessayer.";
        if (result.errors) {
          Object.entries(result.errors).forEach(([field, error]) => {
            const control = form.querySelector(`[name="${field}"]`);
            if (control instanceof HTMLElement) {
              control.setAttribute("aria-invalid", "true");
            }
          });
        }
      }
    } catch (error) {
      formError.textContent = error instanceof SyntaxError
        ? "Réponse invalide du serveur. Vérifiez la taille de vos fichiers ou contactez-nous directement."
        : "Erreur de connexion. Veuillez vérifier votre connexion Internet et réessayer.";
      console.error("Erreur lors de la soumission:", error);
    } finally {
      if (submitButton instanceof HTMLButtonElement) submitButton.disabled = false;
    }
  });
}

const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());
