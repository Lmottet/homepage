import { profile } from '../content/profile';
import { isPlaceholder } from '../content/types';
import { m } from '../paraglide/messages';
import { Text } from './Text';

/** The owner's socials from the profile Content, in file order. A Placeholder URL renders no link. */
export function Socials() {
  return (
    <ul data-socials aria-label={m.socials_label()} className='m-0 grid list-none gap-1 p-0'>
      {profile.socials.map((social, index) => {
        const label = (
          <>
            <Text value={social.network} /> <span className='text-muted'>/</span> <Text value={social.handle} />
          </>
        );
        return (
          // Socials have no id: file order is their identity.
          // eslint-disable-next-line @eslint-react/no-array-index-key
          <li key={index} data-social>
            {isPlaceholder(social.url) ? label : <a href={social.url}>{label}</a>}
          </li>
        );
      })}
    </ul>
  );
}
