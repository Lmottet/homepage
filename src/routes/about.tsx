import { createFileRoute } from '@tanstack/react-router';

import { m } from '../paraglide/messages';

export const Route = createFileRoute('/about')({
  component: About,
});

function About() {
  return <p>{m.about_stub()}</p>;
}
