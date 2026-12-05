// "Talk to a person", top right, as in the Stitch screens.
import { Phone } from '@phosphor-icons/react';
import { useSession } from '../app/session.jsx';
import { t } from '../lib/i18n.js';
import { Button } from './ui.jsx';
import './screens.css';

export default function ScreenTools() {
  const { session, go } = useSession();
  return (
    <div className="screen-tools">
      <Button onClick={() => go('danger')}>
        <Phone size={24} aria-hidden="true" /> {t(session.language, 'help.talk')}
      </Button>
    </div>
  );
}
