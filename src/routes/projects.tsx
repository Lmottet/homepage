import { createFileRoute } from '@tanstack/react-router';

import { ProjectList } from '../components/ProjectList';
import { projects } from '../content/projects';
import { m } from '../paraglide/messages';

export const Route = createFileRoute('/projects')({
  component: Projects,
});

function Projects() {
  return (
    <section aria-labelledby='projects-heading'>
      <h1 id='projects-heading' className='mt-0 mb-8 border-b border-line pb-2 text-[0.8em] font-semibold tracking-label uppercase'>
        {m.projects_heading()}
      </h1>
      <ProjectList projects={projects} />
    </section>
  );
}
