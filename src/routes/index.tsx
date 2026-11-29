import { createFileRoute } from '@tanstack/react-router';

import { m } from '../paraglide/messages';

export const Route = createFileRoute('/')({
  component: Home,
});

function Home() {
  return (
    <main className='mx-auto max-w-prose px-4 py-12'>
      <p>{m.home_stub()}</p>
    </main>
  );
}
