import { createFileRoute } from '@tanstack/react-router';

import { m } from '../paraglide/messages';

export const Route = createFileRoute('/')({
  component: Home,
});

function Home() {
  return <p>{m.home_stub()}</p>;
}
