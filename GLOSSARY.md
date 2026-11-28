# Glossary

**Site**: the public personal profile/portfolio of its owner, served at one canonical origin (the **Site URL**).

**Locale**: a language the Site is published in (`en`, `fr`, `de`). Every Page exists in every Locale.

**Default Locale**: the Locale whose Pages have no locale prefix in their path (`en`). Other Locales are prefixed (`/fr/...`). Visitors are never redirected based on browser language.

**Page**: one addressable piece of the Site (Home, Projects, About, Contact, Not Found), independent of Locale. A Page in a given Locale is a **Localized Page**, and each Localized Page has exactly one **Canonical URL**.

**Content**: the owner-editable text and data shown on Pages (bio, Projects, CV entries, links), kept apart from layout. Content is translated per Locale; a missing translation is an error, never a silent fallback.

**UI String**: short interface text (navigation, labels, buttons), translated per Locale, distinct from Content.

**Project**: one entry in the portfolio, shown on the Projects Page.

**Placeholder**: Content clearly marked as not yet written by the owner. Personal facts are never invented; they are Placeholders until the owner supplies them.

_Avoid_: "route" for Page (a route is an implementation detail); "translation" for Locale.
