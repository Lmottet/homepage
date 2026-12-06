// Initiatives: work the owner drove that changed how a team builds software (a stack direction, a dev practice).
// Shown on the About Page, in file order; the `featured` ones also on Home (title and outcome only), in file order. Never tied to an org, a role or dates: the type has no field for them.
// Every entry stays a Placeholder until the owner writes it. Never invent personal Content.
import { type Localized, type Placeholder, type Prose } from './types.ts';

export interface Initiative {
  title: Localized<string>;
  description: Localized<Prose>;
  /** Tech names, invariant across Locales, in file order. */
  tech?: readonly (string | Placeholder)[];
  /** One line on what changed: shown on Home under the title, for Featured Initiatives. */
  outcome: Localized<string>;
  /** Also shown on Home as a Featured Initiative. */
  featured: boolean;
}

export const initiatives = [
  {
    title: { en: 'React, one component at a time', fr: 'React, un composant à la fois' },
    description: {
      en: `I brought React to a team that built on ASP.NET. Instead of a rewrite, we wrote new code as React components and mounted them inside the existing ASP.NET apps, the same gradual path that worked for React at Meta. Each round of maintenance then moved a little more of an app over.

In parallel, every new front end was written in React from the start, and React became our default. I set up the tooling and the practices around it, following the industry standard as it moved: ESLint, Prettier and webpack first, then Next.js, then Vite with TanStack Router. We have built close to 20 React apps since.`,
      fr: `J'ai fait entrer React dans une équipe qui travaillait en ASP.NET. Plutôt que de tout réécrire, nous avons écrit le nouveau code en composants React, intégrés dans les applications ASP.NET existantes, la même approche progressive qui a réussi à React chez Meta. Chaque maintenance faisait ensuite basculer un peu plus de l'application.

En parallèle, chaque nouveau front end a été écrit en React dès le départ, et React est devenu notre choix par défaut. J'ai mis en place l'outillage et les bonnes pratiques autour, en suivant les standards du moment : ESLint, Prettier et webpack d'abord, puis Next.js, puis Vite avec TanStack Router. Nous avons construit près de 20 applications React depuis.`,
    },
    tech: ['React', 'ASP.NET', 'ESLint', 'Prettier', 'webpack', 'Next.js', 'Vite', 'TanStack Router'],
    outcome: {
      en: 'New React code inside existing ASP.NET apps, migrated a little further with each round of maintenance, while new front ends started in React.',
      fr: 'Du nouveau code React dans les applications ASP.NET existantes, migrées un peu plus à chaque maintenance, pendant que les nouveaux front ends démarraient en React.',
    },
    featured: true,
  },
  {
    title: { en: 'React Native for mobile', fr: 'React Native pour le mobile' },
    description: {
      en: 'I built our first React Native app and set up the practices that came with it. React Native became our default for mobile development, and we are now nearing 10 mobile apps.',
      fr: "J'ai construit notre première application React Native et mis en place les bonnes pratiques qui vont avec. React Native est devenu notre choix par défaut pour le mobile, et nous approchons aujourd'hui des 10 applications mobiles.",
    },
    tech: ['React Native'],
    outcome: {
      en: 'Our default for mobile since my first app, with nearly 10 mobile apps now.',
      fr: "Notre choix par défaut pour le mobile depuis ma première application, avec près de 10 applications mobiles aujourd'hui.",
    },
    featured: false,
  },
  {
    title: { en: 'From Azure DevOps to GitHub', fr: "D'Azure DevOps à GitHub" },
    description: {
      en: "As AI spread through our work, I led the move from Azure DevOps to GitHub, to take advantage of GitHub Copilot's coding agents. I was the main driver behind the new CI/CD practices and models that came with it, moving us from Azure Pipelines to GitHub Actions.",
      fr: "Avec l'arrivée de l'IA dans notre travail, j'ai mené le passage d'Azure DevOps à GitHub, pour tirer parti des agents de code de GitHub Copilot. J'ai été le principal moteur des nouvelles pratiques et des nouveaux modèles de CI/CD qui ont suivi, en passant d'Azure Pipelines à GitHub Actions.",
    },
    tech: ['GitHub', 'GitHub Actions', 'GitHub Copilot'],
    outcome: {
      en: 'The move from Azure DevOps to GitHub, and the CI/CD practices that came with GitHub Actions.',
      fr: "Le passage d'Azure DevOps à GitHub, et les pratiques de CI/CD qui ont suivi avec GitHub Actions.",
    },
    featured: false,
  },
  {
    title: { en: 'Half our projects on Terraform in a year', fr: 'La moitié de nos projets sous Terraform en un an' },
    description: {
      en: 'I used the move to GitHub to bring in Terraform. It standardised how we build infrastructure, made deployments easier, and built trust in our security practices on the infrastructure side. Half our projects moved to Terraform in a single year.',
      fr: "J'ai profité du passage à GitHub pour adopter Terraform. Il a standardisé notre façon de construire l'infrastructure, simplifié les déploiements et renforcé la confiance dans nos pratiques de sécurité côté infrastructure. La moitié de nos projets est passée à Terraform en une seule année.",
    },
    tech: ['Terraform'],
    outcome: {
      en: 'Infrastructure built the same way everywhere, simpler deployments, and more trust in our security on the infrastructure side.',
      fr: 'Une infrastructure construite partout de la même façon, des déploiements simplifiés et plus de confiance dans notre sécurité côté infrastructure.',
    },
    featured: true,
  },
  {
    title: { en: 'A shared library instead of copy-paste', fr: 'Une bibliothèque partagée plutôt que du copier-coller' },
    description: {
      en: `Every project kept rebuilding the same plumbing, so I created our internal .NET / C# library, and I maintain it. One NuGet package covers transactional and scheduled emails, scheduled reports delivered as spreadsheets, Liquid templating, and composable prompts for LLM features, on ASP.NET and Azure Functions.

Projects plug it in instead of rewriting it, and a fix or an improvement reaches all of them at once.`,
      fr: `Chaque projet reconstruisait la même tuyauterie : j'ai donc créé notre bibliothèque .NET / C# interne, et je la maintiens. Un seul package NuGet couvre les e-mails transactionnels et planifiés, les rapports planifiés livrés sous forme de tableurs, le templating Liquid et la composition de prompts pour les fonctionnalités à base de LLM, sur ASP.NET et Azure Functions.

Les projets la branchent au lieu de la réécrire, et un correctif ou une amélioration leur parvient à tous d'un coup.`,
    },
    tech: ['.NET / C#', 'NuGet', 'Azure Functions', 'Liquid'],
    outcome: {
      en: 'One NuGet package for the plumbing every project used to rebuild: a fix reaches all of them at once.',
      fr: "Un seul package NuGet pour la tuyauterie que chaque projet reconstruisait : un correctif leur parvient à tous d'un coup.",
    },
    featured: false,
  },
  {
    title: { en: 'One template for every new project', fr: 'Un template pour chaque nouveau projet' },
    description: {
      en: `I built the fullstack template new products start from, so a project begins as a working app with our best practices already in place, rather than a blank page.

It covers the whole stack: a .NET / C# API with authentication and database migrations, Azure Functions, a React web app and an admin console, an Expo mobile app, Terraform for the infrastructure, and GitHub Actions pipelines that deploy it all. A complete example runs through every layer as the pattern to copy, and a setup guide takes a fresh clone all the way to a deployed project.`,
      fr: `J'ai construit le template fullstack dont partent les nouveaux produits, pour qu'un projet démarre comme une application qui fonctionne, avec nos bonnes pratiques déjà en place, plutôt qu'avec une page blanche.

Il couvre toute la stack : une API .NET / C# avec authentification et migrations de base de données, des Azure Functions, une application web React et une console d'administration, une application mobile Expo, Terraform pour l'infrastructure, et des pipelines GitHub Actions qui déploient le tout. Un exemple complet traverse chaque couche comme modèle à reproduire, et un guide d'installation mène d'un clone tout neuf jusqu'à un projet déployé.`,
    },
    tech: ['.NET / C#', 'React', 'Expo', 'Azure Functions', 'Terraform', 'GitHub Actions'],
    outcome: {
      en: 'New products start as a working app and API, with authentication, CI/CD and infrastructure as code, ready to deploy instead of a blank page.',
      fr: "Les nouveaux produits démarrent comme une application et une API qui fonctionnent, avec authentification, CI/CD et infrastructure as code, prêtes à déployer plutôt qu'une page blanche.",
    },
    featured: true,
  },
  {
    title: { en: 'Shared AI skills for the whole team', fr: "Des skills d'IA partagés par toute l'équipe" },
    description: {
      en: `As AI coding agents became part of daily work, I gathered our team's know-how into shared skills, packaged as a Claude Code plugin: preferred libraries per stack, how we layer a .NET / C# API, how we structure React and Expo apps, our git workflow.

Projects rely on them instead of copy-pasting the same guidance, specialised knowledge lives in one place, and a release flow means everyone gets an update only once it is ready.`,
      fr: `Quand les agents de code IA sont entrés dans le travail quotidien, j'ai rassemblé le savoir-faire de l'équipe en skills partagés, distribués sous forme de plugin Claude Code : bibliothèques préférées par stack, découpage en couches d'une API .NET / C#, structure des applications React et Expo, workflow git.

Les projets s'appuient dessus au lieu de recopier les mêmes consignes, le savoir spécialisé vit en un seul endroit, et un circuit de release fait que chacun ne reçoit une mise à jour qu'une fois prête.`,
    },
    tech: ['Claude Code'],
    outcome: {
      en: "The team's know-how in one Claude Code plugin, so every project's AI agents follow the same practices.",
      fr: "Le savoir-faire de l'équipe réuni dans un plugin Claude Code, pour que les agents IA de chaque projet suivent les mêmes pratiques.",
    },
    featured: true,
  },
] satisfies Initiative[];
