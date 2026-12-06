import type { ReactNode } from 'react';

import { createFileRoute } from '@tanstack/react-router';

import { Prompt } from '../components/Prompt';
import { Prose } from '../components/Prose';
import { Text } from '../components/Text';
import { influenceDomain, influences, type Influence } from '../content/influences';
import { initiatives, type Initiative } from '../content/initiatives';
import { profile } from '../content/profile';
import { stack } from '../content/stack';
import { isPlaceholder } from '../content/types';
import { m } from '../paraglide/messages';

export const Route = createFileRoute('/about')({
  component: About,
});

// Typed as the module interfaces, so optional fields stay optional whatever the current seeds hold.
const allInitiatives: readonly Initiative[] = initiatives;
const allInfluences: readonly Influence[] = influences;

// A profile, not a CV: long bio, then Initiatives, the stack grid and Influences (spec "Page composition").
// Every entry comes from Content, in file order. Entries have no id: file order is their identity.
function About() {
  return (
    <div>
      <Prompt command='cat about.md' />
      <div className='mt-2 grid gap-12'>
        {/* The Page's h1 heads the bio: a separate "Bio" label right under it would say the same thing twice. */}
        <AboutSection id='bio' heading={m.about_heading()} level={1}>
          <div data-profile='bio' className='grid gap-4'>
            <Prose value={profile.bio} />
          </div>
        </AboutSection>

        <AboutSection id='initiatives' heading={m.about_initiatives_heading()}>
          <ul className='m-0 grid list-none gap-8 p-0'>
            {allInitiatives.map((initiative, index) => (
              // eslint-disable-next-line @eslint-react/no-array-index-key
              <li key={index} data-initiative className='grid gap-2'>
                <h3 data-initiative-title className='m-0 font-semibold text-strong'>
                  <Text value={initiative.title} />
                </h3>
                <div data-initiative-description className='grid gap-4'>
                  <Prose value={initiative.description} />
                </div>
                {initiative.tech !== undefined && initiative.tech.length > 0 && (
                  <ul className='m-0 flex list-none flex-wrap gap-x-3 gap-y-1 p-0 text-[0.88em] text-muted'>
                    {initiative.tech.map((item, techIndex) => (
                      // eslint-disable-next-line @eslint-react/no-array-index-key
                      <li key={techIndex} data-initiative-tech>
                        <Text value={item} />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </AboutSection>

        <AboutSection id='stack' heading={m.about_stack_heading()}>
          <ul className='m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3 p-0'>
            {stack.map((category, index) => (
              // eslint-disable-next-line @eslint-react/no-array-index-key
              <li key={index} data-stack-category className='rounded-console border border-line bg-surface px-4 py-3'>
                <div data-stack-label className='text-[0.8em] tracking-label text-muted uppercase'>
                  <Text value={category.label} />
                </div>
                {/* One item per line from `md`; below it a wrapping row, like a project's tech, so the stack stays short.
                    The 2ch gap (two spaces) keeps multi-word items such as "Spring Boot" apart from their neighbours. */}
                <ul className='mt-2 mb-0 flex list-none flex-wrap gap-x-[2ch] p-0 md:block'>
                  {category.items.map((item, itemIndex) => (
                    // eslint-disable-next-line @eslint-react/no-array-index-key
                    <li key={itemIndex} data-stack-item>
                      <Text value={item} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </AboutSection>

        <AboutSection id='influences' heading={m.about_influences_heading()}>
          <ul className='m-0 list-none p-0'>
            {allInfluences.map((influence, index) => {
              const name = (
                <span data-influence-name>
                  <Text value={influence.name} />
                </span>
              );
              return (
                // eslint-disable-next-line @eslint-react/no-array-index-key
                <li key={index} data-influence className='flex items-baseline gap-3 border-b border-dashed border-line py-2'>
                  <span className='grid gap-1'>
                    {isPlaceholder(influence.url) ? name : <a href={influence.url}>{name}</a>}
                    {influence.note !== undefined && (
                      <span data-influence-note className='text-[0.88em] text-muted'>
                        <Text value={influence.note} />
                      </span>
                    )}
                  </span>
                  <span data-influence-domain className='ml-auto text-[0.88em] whitespace-nowrap text-muted'>
                    {isPlaceholder(influence.url) ? (
                      <Text value={influenceDomain(influence.url)} />
                    ) : (
                      // A second click target for the same URL, styled as before. The name is the real link: this one
                      // is hidden from assistive tech and the tab order, so nothing is announced or focused twice.
                      <a href={influence.url} aria-hidden='true' tabIndex={-1} className='text-inherit no-underline hover:underline'>
                        <Text value={influenceDomain(influence.url)} />
                      </a>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </AboutSection>
      </div>
    </div>
  );
}

function AboutSection({ id, heading, level = 2, children }: Readonly<{ id: string; heading: string; level?: 1 | 2; children: ReactNode }>) {
  const Heading = level === 1 ? 'h1' : 'h2';
  return (
    <section data-about-section={id} aria-labelledby={`about-${id}`}>
      <Heading id={`about-${id}`} className='mb-4 border-b border-line pb-2 text-[0.8em] font-semibold tracking-label uppercase'>
        {heading}
      </Heading>
      {children}
    </section>
  );
}
