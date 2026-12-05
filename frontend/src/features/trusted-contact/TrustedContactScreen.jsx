// Owner: Anansi. MOCK ONLY: nothing is sent, stored or opened in the messaging app (FR-TC-01 to 03).
// Production design: docs/architecture/trusted-contact.md
import { ArrowLeft, ArrowRight, PaperPlaneRight } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useSession } from '../../app/session.jsx';
import ScreenTools from '../../components/ScreenTools.jsx';
import { Badge, Banner, Button } from '../../components/ui.jsx';
import contacts from '../../data/contacts.json';
import { TEMPLATES, templateKey } from '../../lib/contact.js';
import { t } from '../../lib/i18n.js';
import ChoiceGroup from '../summary/ChoiceGroup.jsx';
import '../summary/summary.css';

export default function TrustedContactScreen() {
  const { session, go } = useSession();
  const tr = (key) => t(session.language, key);
  const allowed = session.consent.contact === true;
  // Local state only: leaving the screen or Quick Exit forgets it.
  const [contactId, setContactId] = useState(contacts[0].id);
  const [templateId, setTemplateId] = useState(TEMPLATES[0]);
  const [simulated, setSimulated] = useState(false);

  // Hidden unless contact consent is on.
  useEffect(() => {
    if (!allowed) go('rights');
  }, [allowed]);
  if (!allowed) return null;

  const contact = contacts.find((c) => c.id === contactId);
  const choose = (set) => (value) => {
    set(value);
    setSimulated(false);
  };

  return (
    <main className="sk">
      <div className="screen-head">
        <div>
          <h1>{tr('contact.title')}</h1>
          <p className="small muted">{tr('contact.demo')}</p>
        </div>
        <ScreenTools audio="contact.demo" />
      </div>
      <div className="two-col two-col-main">
        <div className="stack">
          <ChoiceGroup
            name="contact"
            columns={1}
            legend={tr('contact.who')}
            options={contacts.map((c) => ({ value: c.id, label: `${c.name} · ${c.phone}` }))}
            value={contactId}
            onChange={choose(setContactId)}
          />
          <ChoiceGroup
            name="message"
            columns={1}
            legend={tr('contact.choose')}
            options={TEMPLATES.map((id) => ({ value: id, label: tr(templateKey(id)) }))}
            value={templateId}
            onChange={choose(setTemplateId)}
          />
        </div>
        <aside className="card stack" aria-label={tr('contact.preview')}>
          <h2>{tr('contact.preview')}</h2>
          <div><Badge tone="warning">DEMO</Badge></div>
          <p className="small muted">{tr('contact.to')}: {contact.name} ({contact.phone})</p>
          <div className="banner banner-info"><p>{tr(templateKey(templateId))}</p></div>
          <Button variant="primary" onClick={() => setSimulated(true)}>
            <PaperPlaneRight size={24} aria-hidden="true" /> {tr('contact.send')}
          </Button>
          <div role="status">
            {simulated && <Banner tone="warning">{tr('contact.simulated')}</Banner>}
          </div>
        </aside>
      </div>
      <div className="actions">
        <Button onClick={() => go('rights')}>
          <ArrowLeft size={24} aria-hidden="true" /> {tr('help.back')}
        </Button>
        <Button variant="primary" onClick={() => go('ussd')}>
          {tr('contact.ussd')} <ArrowRight size={24} aria-hidden="true" />
        </Button>
      </div>
    </main>
  );
}
