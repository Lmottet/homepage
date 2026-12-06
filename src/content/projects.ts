// The owner's Projects: every one on the Projects Page, the `featured` ones also on Home. Both in file order, never sorted.
// Every field stays a Placeholder until the owner writes it. Never invent Projects.
import { type Localized, type Placeholder, type Prose, type Url } from './types.ts';

/** Link label comes from UI Strings by kind (`project_link_<kind>`). */
export type ProjectLinkKind = 'repo' | 'live' | 'article';

export interface ProjectLink {
  kind: ProjectLinkKind;
  url: Url;
}

export interface Project {
  /** Stable identifier (the `data-project` attribute). Never shown, never translated. */
  id: string;
  /** Translated: a descriptive name reads in the visitor's Locale, and names no client or product the owner keeps private. */
  name: Localized<string>;
  /** YYYY, invariant across Locales. */
  year: string | Placeholder;
  /** Tech names, invariant across Locales, in file order: back end, then web, then mobile, then infrastructure. */
  tech: readonly (string | Placeholder)[];
  /** In file order. */
  links: readonly ProjectLink[];
  /** Also shown on Home as a Featured Project. */
  featured: boolean;
  summary: Localized<string>;
  /** Longer description, shown on the Projects Page only. */
  description?: Localized<Prose>;
}

export const projects = [
  {
    id: 'homepage',
    name: { en: 'This site', fr: 'Ce site' },
    year: '2026',
    tech: ['TanStack Start', 'React', 'TypeScript', 'Tailwind CSS', 'Paraglide', 'Cloudflare Workers'],
    links: [{ kind: 'repo', url: 'https://github.com/Lmottet/homepage' }],
    featured: false,
    summary: {
      en: 'My personal site, in English and French: a static, prerendered site styled like a terminal.',
      fr: 'Mon site personnel, en anglais et en français : un site statique, prérendu, au style d’un terminal.',
    },
    description: {
      en: `Every page is prerendered at build time with TanStack Start and served as static assets on Cloudflare Workers, with no server code. Translations go through Paraglide, and each page has its English and French twin.

Before each deployment, a Site check written for the project tests the built site over HTTP: redirects, headers, meta tags, sitemap, structured data and llms.txt, plus a guard against unfinished content. Continuous integration publishes a preview for every pull request and runs the same check against it.`,
      fr: `Chaque page est prérendue au build avec TanStack Start et servie comme fichiers statiques sur Cloudflare Workers, sans code serveur. Les traductions passent par Paraglide, et chaque page a sa jumelle en anglais et en français.

Avant chaque déploiement, un Site check écrit pour le projet teste le site construit en HTTP : redirections, en-têtes, balises meta, sitemap, données structurées et llms.txt, plus un garde-fou contre le contenu inachevé. L'intégration continue publie une préversion pour chaque pull request et y lance le même contrôle.`,
    },
  },
  {
    id: 'mentoring-platform',
    name: { en: 'Mentoring platform', fr: 'Plateforme de mentorat' },
    year: '2026',
    tech: ['.NET / C#', 'Next.js', 'Terraform', 'Sentry'],
    links: [],
    featured: false,
    summary: {
      en: 'A mentoring and personal-development platform, where I led a technical overhaul and built a personality test.',
      fr: 'Une plateforme de mentorat et de développement personnel, où j’ai mené une refonte technique et construit un test de personnalité.',
    },
    description: {
      en: `I joined a platform already in production that matches mentors and mentees and runs meetings, video calls and coaching programmes.

My main contribution was a technical overhaul: fixing critical security findings, moving the existing Azure infrastructure under Terraform, adding observability with OpenTelemetry, Log Analytics and Sentry, and cleaning up dependencies. I also built a free personality test, based on the HEXACO model, whose reports are reviewed by an admin before they are sent.`,
      fr: `J'ai rejoint une plateforme déjà en production, qui met en relation mentors et mentorés et organise rencontres, appels vidéo et programmes de coaching.

Ma contribution principale a été une refonte technique : correction de failles de sécurité critiques, reprise de l'infrastructure Azure existante sous Terraform, observabilité avec OpenTelemetry, Log Analytics et Sentry, et nettoyage des dépendances. J'ai aussi construit un test de personnalité gratuit, basé sur le modèle HEXACO, dont les rapports sont validés par un administrateur avant envoi.`,
    },
  },
  {
    id: 'maintenance-planning',
    name: { en: 'Industrial maintenance planning', fr: 'Planification de la maintenance industrielle' },
    year: '2026',
    tech: ['.NET / C#', 'SQL Server', 'React', 'TanStack Router', 'Expo', 'Terraform'],
    links: [],
    featured: false,
    summary: {
      en: 'The rebuild of an industrial plant’s maintenance planning app, from legacy PHP to .NET / C# and React.',
      fr: 'La reconstruction de l’application de planification de la maintenance d’un site industriel, d’un PHP historique vers .NET / C# et React.',
    },
    description: {
      en: `The plant planned its maintenance in a legacy PHP and MariaDB app. We migrated it to a modern stack, rewriting it on .NET / C#, SQL Server and React.

I was one of its two main developers: screens, data migration, user rights, and the Azure setup.`,
      fr: `Le site planifiait sa maintenance dans une application PHP et MariaDB historique. Nous l'avons migrée vers une stack moderne, en la réécrivant en .NET / C#, SQL Server et React.

J'en ai été l'un des deux principaux développeurs : écrans, migration des données, gestion des droits et mise en place sur Azure.`,
    },
  },
  {
    id: 'workshop-management',
    name: { en: 'Heavy-vehicle workshop management platform', fr: "Plateforme de gestion d'ateliers poids lourds" },
    year: '2026',
    tech: ['.NET / C#', 'React', 'TanStack Router', 'Mantine', 'Vite', 'React Native', 'Expo', 'Terraform'],
    links: [],
    featured: true,
    summary: {
      en: 'A tablet-first platform for heavy-vehicle maintenance workshops, replacing a patchwork of legacy tools with one place for every repair order.',
      fr: "Une plateforme pensée pour la tablette, destinée aux ateliers d'entretien de poids lourds, qui remplace un ensemble d'outils historiques par un seul endroit pour chaque ordre de réparation.",
    },
    description: {
      en: `Truck and bus workshops ran on several separate legacy systems, glued together by email. This platform gives them a single, real-time view: repair orders from creation to closing, time tracking per job, vehicle-specific inspection checklists, parts orders, approvals, and photos and videos attached to the work. It handles around 10,000 repair orders a year, day and night.

Mechanics use a React Native tablet app; managers and the front desk use a React web dashboard, which also runs on always-on screens in the workshop. Both talk to a .NET / C# API, deployed with Terraform. I was the main contributor, on the apps, the API and the infrastructure.`,
      fr: `Les ateliers camions et bus tournaient sur plusieurs systèmes historiques séparés, reliés par e-mail. Cette plateforme leur donne une vue unique et en temps réel : ordres de réparation de la création à la clôture, pointage du temps par tâche, checklists d'inspection adaptées au véhicule, commandes de pièces, validations, et photos et vidéos jointes au travail. Elle traite environ 10 000 ordres de réparation par an, de jour comme de nuit.

Les mécaniciens utilisent une application tablette React Native ; les responsables et l'accueil, un tableau de bord web React, qui tourne aussi sur des écrans allumés en permanence dans l'atelier. Les deux s'appuient sur une API .NET / C#, déployée avec Terraform. J'en ai été le principal contributeur, sur les applications, l'API et l'infrastructure.`,
    },
  },
  {
    id: 'meal-vouchers',
    name: { en: 'Digital voucher management platform', fr: 'Plateforme de gestion de chèques-repas numériques' },
    year: '2023',
    tech: ['.NET / C#', 'Salt Edge', 'Next.js', 'React', 'TypeScript', 'Mantine', 'Expo', 'Azure'],
    links: [],
    featured: true,
    summary: {
      en: 'A platform that takes meal vouchers digital: it reads users’ banking transactions and works out the refunds they are entitled to. I designed and built it end to end.',
      fr: 'Une plateforme qui digitalise les chèques repas : elle lit les transactions bancaires des utilisateurs et calcule les remboursements auxquels ils ont droit. Je l’ai conçue et construite de bout en bout.',
    },
    description: {
      en: `Instead of paper vouchers, users connect their bank account through Salt Edge, a PSD2 provider. Business rules set by the platform admin decide, from those transactions, what refunds and cashback each user is entitled to, and the platform prepares the bank transfers that pay them out.

One Next.js app serves end users, employer admins and the platform back office, with an Expo mobile app on top. Behind them, a .NET / C# API checks authorisation and exposes the data, and Azure Functions run the data processing: synchronisation, qualification, derivation. Everything runs on Azure: App Service, Functions, SQL Database, Service Bus.

I took it from first analysis to production: specifications, estimates, development, testing, infrastructure, continuous integration and deployment. I wrote the largest share of its code, and almost all of the mobile app.`,
      fr: `Plus de chèques papier : les utilisateurs connectent leur compte bancaire via Salt Edge, un prestataire PSD2. Des règles métier définies par l'administrateur de la plateforme déterminent, à partir de ces transactions, les remboursements et le cashback auxquels chaque utilisateur a droit, et la plateforme prépare les virements qui les versent.

Une seule application Next.js sert les utilisateurs, les administrateurs côté employeur et le back-office de la plateforme, complétée par une application mobile Expo. Derrière, une API .NET / C# vérifie les autorisations et expose les données, et des Azure Functions traitent les données : synchronisation, qualification, dérivation. Le tout tourne sur Azure : App Service, Functions, SQL Database, Service Bus.

Je l'ai menée de la première analyse jusqu'à la production : spécifications, estimations, développement, tests, infrastructure, intégration continue et déploiement. J'en ai écrit la plus grande part du code, et presque toute l'application mobile.`,
    },
  },
  {
    id: 'employee-mobility',
    name: { en: 'Remote work management platform', fr: 'Plateforme de gestion du télétravail' },
    year: '2023',
    tech: ['.NET / C#', 'React', 'JavaScript', 'Bootstrap', 'Power BI'],
    links: [],
    featured: false,
    summary: {
      en: 'A B2B platform to manage where employees work, on the web and on mobile.',
      fr: 'Une plateforme B2B pour gérer où travaillent les employés, sur le web et sur mobile.',
    },
    description: {
      en: 'A web app hosted on Azure and a mobile app in the stores, with Power BI reports that each user can shape to their needs. I analysed the existing stack and designed the strategy to migrate it, and I fixed bugs and added features along the way.',
      fr: "Une application web hébergée sur Azure et une application mobile sur les stores, avec des rapports Power BI que chaque utilisateur adapte à ses besoins. J'ai analysé la stack existante et conçu la stratégie pour la migrer, tout en corrigeant des bugs et en ajoutant des fonctionnalités.",
    },
  },
  {
    id: 'ing-payments',
    name: { en: 'ING Luxembourg payments', fr: 'Paiements ING Luxembourg' },
    year: '2022',
    tech: ['Java', 'Spring Boot', 'Maven', 'Mockito'],
    links: [],
    featured: false,
    summary: {
      en: 'Critical payment software at ING Luxembourg, maintained and extended with new features on top of the existing mainframe.',
      fr: 'Des logiciels de paiement critiques chez ING Luxembourg, maintenus et enrichis de nouvelles fonctionnalités au-dessus du mainframe existant.',
    },
    description: {
      en: "For a year and a half, as a consultant in ING Luxembourg's payment tribe, I was part of an agile team that maintained critical payment software and built new features on top of the existing mainframe, working closely with the team's COBOL developers. On the Java back end, I improved the architecture and its abstractions, redefined APIs and processes, and worked on continuous delivery.",
      fr: "Pendant un an et demi, en tant que consultant dans la tribu paiements d'ING Luxembourg, j'ai fait partie d'une équipe agile qui maintenait des logiciels de paiement critiques et construisait de nouvelles fonctionnalités au-dessus du mainframe existant, en étroite collaboration avec les développeurs COBOL de l'équipe. Sur le back-end Java, j'ai amélioré l'architecture et ses abstractions, redéfini des API et des processus, et travaillé sur la livraison continue.",
    },
  },
  {
    id: 'bil-digital-onboarding',
    name: { en: 'BIL digital onboarding', fr: 'Onboarding digital BIL' },
    year: '2021',
    tech: ['Java', 'Spring Boot', 'Spring Cloud', 'Flowable', 'React', 'Jenkins', 'SonarQube'],
    links: [],
    featured: true,
    summary: {
      en: 'A fully online, 10-minute account opening for new BIL clients: KYC collection, video identity verification and digital signature.',
      fr: "Une ouverture de compte 100 % en ligne en 10 minutes pour les nouveaux clients de la BIL : collecte KYC, vérification d'identité par vidéo et signature électronique.",
    },
    description: {
      en: `For nearly three years, as a consultant for BIL, I was part of the agile team building its digital onboarding. The goal: let a prospective client open an account entirely online, in about 10 minutes.

Behind the interface, a back end ran the whole process: KYC collection, AML scoring, creating the client in the mainframe, video identification and digital signature of the documents. We built it in Java with Spring Boot, ran the process on Flowable, and gave it a React front end. I led on a range of topics, from analysis and writing stories to implementation, architecture improvements and migrations.`,
      fr: `Pendant près de trois ans, en tant que consultant pour la BIL, j'ai fait partie de l'équipe agile qui construisait son onboarding digital. L'objectif : permettre à un futur client d'ouvrir un compte entièrement en ligne, en 10 minutes environ.

Derrière l'interface, un back-end pilotait tout le parcours : collecte KYC, scoring AML, création du client dans le mainframe, identification par vidéo et signature électronique des documents. Nous l'avons construit en Java avec Spring Boot, avec Flowable pour orchestrer le processus et un front-end React. J'ai mené des sujets variés, de l'analyse et l'écriture des stories à l'implémentation, en passant par l'amélioration de l'architecture et les migrations.`,
    },
  },
] satisfies Project[];
