import { createFileRoute } from '@tanstack/react-router';

import { m } from '../paraglide/messages';

export const Route = createFileRoute('/projects')({
  component: Projects,
});

function Projects() {
  return <p>{m.projects_stub()}</p>;
}
