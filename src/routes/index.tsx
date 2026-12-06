import { createFileRoute } from '@tanstack/react-router';

import { ProjectList } from '../components/ProjectList';
import { Prompt } from '../components/Prompt';
import { Socials } from '../components/Socials';
import { Text } from '../components/Text';
import { initiatives } from '../content/initiatives';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { isPlaceholder, localize } from '../content/types';
import { m } from '../paraglide/messages';
import { getLocale } from '../paraglide/runtime';

export const Route = createFileRoute('/')({
  component: Home,
});

// Featured Initiatives, in file order: the evidence for the headline, so they come before Featured Projects.
const featuredInitiatives = initiatives.filter((initiative) => initiative.featured);

/** The headline, its first sentence ("Developer.") in the accent colour. The full stop stays in the text colour, so
the sentence still visibly ends before the next one. A headline with a single sentence shows as plain text. */
function Headline() {
  const headline = localize(profile.headline, getLocale());
  if (isPlaceholder(headline)) return <Text value={headline} />;
  const end = headline.indexOf('. ');
  if (end === -1) return <>{headline}</>;
  return (
    <>
      <span className='text-accent'>{headline.slice(0, end)}</span>
      {headline.slice(end)}
    </>
  );
}

function Home() {
  return (
    <div className='grid gap-12'>
      <section>
        <Prompt command='whoami' />
        <h1 className='mt-2 mb-4 text-[1.9em] leading-tight font-semibold'>{profile.name}</h1>
        <p data-profile='headline' className='mt-0 mb-4'>
          <Headline />
        </p>
        <p data-profile='short-bio' className='m-0'>
          <Text value={profile.shortBio} />
        </p>
      </section>

      <section aria-labelledby='home-featured-initiatives'>
        <h2 id='home-featured-initiatives' className='mb-6 border-b border-line pb-2 text-[0.8em] font-semibold tracking-label uppercase'>
          {m.featured_initiatives_heading()}
        </h2>
        <ul data-featured-initiatives className='m-0 grid list-none gap-6 p-0'>
          {featuredInitiatives.map((initiative, index) => (
            // Initiatives have no id: file order is their identity.
            // eslint-disable-next-line @eslint-react/no-array-index-key
            <li key={index} data-initiative className='grid gap-1'>
              <h3 data-initiative-title className='m-0 text-[1.1em] font-semibold text-strong'>
                <Text value={initiative.title} />
              </h3>
              <p data-initiative-outcome className='m-0'>
                <Text value={initiative.outcome} />
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby='home-featured-projects'>
        <h2 id='home-featured-projects' className='mb-6 border-b border-line pb-2 text-[0.8em] font-semibold tracking-label uppercase'>
          {m.featured_projects_heading()}
        </h2>
        <ProjectList projects={projects.filter((project) => project.featured)} featured />
      </section>

      <section aria-labelledby='home-socials'>
        <h2 id='home-socials' className='mb-4 border-b border-line pb-2 text-[0.8em] font-semibold tracking-label uppercase'>
          {m.socials_heading()}
        </h2>
        <Socials />
      </section>
    </div>
  );
}
