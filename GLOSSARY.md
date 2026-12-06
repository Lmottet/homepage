# Glossary

**Site**: the public personal profile/portfolio of its owner, served at one canonical origin (the **Site URL**).

**Locale**: a language the Site is published in (`en`, `fr`). Every Page exists in every Locale.

**Default Locale**: the Locale whose Pages have no locale prefix in their path (`en`). Other Locales are prefixed (`/fr/...`). Visitors are never redirected based on browser language.

**Page**: one addressable piece of the Site (Home, Projects, About, Not Found), independent of Locale. A Page in a given Locale is a **Localized Page**, and each Localized Page has exactly one **Canonical URL**.

**Content**: the owner-editable text and data shown on Pages (bio, Projects, Initiatives, stack, Influences, links), kept apart from layout. Content is translated per Locale; a missing translation is an error, never a silent fallback.

**UI String**: short interface text (navigation, labels, buttons), translated per Locale, distinct from Content.

**Project**: one entry in the portfolio, shown on the Projects Page.

**Featured Project**: a Project the owner has chosen to also show on the Home Page.

**Influence**: a person, book, or site the owner credits as shaping their work, listed with a link on the About Page.

**Initiative**: a piece of work the owner drove that changed how a team builds software (a stack direction, a dev practice). Never tied to an employer, role, or dates.
_Avoid_: achievement, experience, job

**Featured Initiative**: an Initiative the owner has chosen to also show on the Home Page, as its title and a one-line outcome, before the Featured Projects.

**About Page**: the Page presenting who the owner is and what they work with. It is a profile, not a career record: no employers, job history, or résumé framing.
_Avoid_: CV, résumé

**Placeholder**: Content clearly marked as not yet written by the owner. Personal facts are never invented; they are Placeholders until the owner supplies them.

**Pixel**: the owner's cat (a grey tabby), drawn as a small animated character that lives on the Site. He is decoration, not Content: he carries no information a visitor needs.
_Avoid_: mascot, pet, avatar (the avatar is the owner's photo); bare "pixel" for the screen unit (say "px")

_Avoid_: "route" for Page (a route is an implementation detail); "translation" for Locale.
