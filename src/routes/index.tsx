import { createFileRoute } from '@tanstack/react-router';

import { ProjectList } from '../components/ProjectList';
import { Socials } from '../components/Socials';
import { Text } from '../components/Text';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { m } from '../paraglide/messages';

export const Route = createFileRoute('/')({
  component: Home,
});

function Home() {
  return (
    <div className='grid gap-12'>
      <section>
        <div className='text-muted'>
          <span className='font-medium text-accent'>$</span> whoami
        </div>
        <h1 className='mt-2 mb-4 text-[1.9em] leading-tight font-semibold'>{profile.name}</h1>
        <p data-profile='headline' className='mt-0 mb-4'>
          <Text value={profile.headline} />
        </p>
        <p data-profile='short-bio' className='m-0'>
          <Text value={profile.shortBio} />
        </p>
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
