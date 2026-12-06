import type { Project, ProjectLinkKind } from '../content/projects';
import { isPlaceholder } from '../content/types';
import { m } from '../paraglide/messages';
import { Prose } from './Prose';
import { PlaceholderText, Text } from './Text';

// Keep the static `m.key()` calls: `inlang check` only sees messages used that way.
const linkLabels: Record<ProjectLinkKind, () => string> = {
  repo: () => m.project_link_repo(),
  live: () => m.project_link_live(),
  article: () => m.project_link_article(),
};

function ProjectEntry({ project, headingLevel, withDescription }: Readonly<{ project: Project; headingLevel: 2 | 3; withDescription: boolean }>) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <li data-project={project.id} className='grid gap-2'>
      {/* Below `md` the year always gets its own line: a wrapping title would otherwise move it around. */}
      <div className='flex flex-col md:flex-row md:flex-wrap md:items-baseline md:gap-x-3'>
        <Heading data-project-field='name' className='m-0 text-[1.1em] font-semibold text-strong'>
          <Text value={project.name} />
        </Heading>
        <span data-project-field='year' className='text-muted'>
          <Text value={project.year} />
        </span>
      </div>
      <p data-project-field='summary' className='m-0'>
        <Text value={project.summary} />
      </p>
      {withDescription && project.description !== undefined && (
        <div data-project-field='description'>
          <Prose value={project.description} />
        </div>
      )}
      <ul data-project-tech aria-label={m.project_tech_label()} className='m-0 flex list-none flex-wrap gap-x-[2ch] p-0 text-[0.9em] text-muted'>
        {project.tech.map((name, index) => (
          // Tech names may repeat as Placeholders: file order is their identity.
          // eslint-disable-next-line @eslint-react/no-array-index-key
          <li key={index}>
            <Text value={name} />
          </li>
        ))}
      </ul>
      {project.links.length > 0 && (
        <ul aria-label={m.project_links_label()} className='m-0 flex list-none flex-wrap gap-x-4 p-0'>
          {project.links.map((link, index) => (
            // eslint-disable-next-line @eslint-react/no-array-index-key
            <li key={index} data-project-link={link.kind}>
              {isPlaceholder(link.url) ? (
                <>
                  {linkLabels[link.kind]()} <PlaceholderText placeholder={link.url} />
                </>
              ) : (
                <a href={link.url}>{linkLabels[link.kind]()}</a>
              )}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/**
Projects in the order given (file order from Content). The Projects Page passes every Project with descriptions;
Home passes the Featured ones (`data-featured-projects`), without descriptions.
*/
export function ProjectList({ projects, featured = false }: Readonly<{ projects: readonly Project[]; featured?: boolean }>) {
  return (
    <ul {...(featured ? { 'data-featured-projects': '' } : { 'data-projects': '' })} className='m-0 grid list-none gap-8 p-0'>
      {projects.map((project) => (
        <ProjectEntry key={project.id} project={project} headingLevel={featured ? 3 : 2} withDescription={!featured} />
      ))}
    </ul>
  );
}
