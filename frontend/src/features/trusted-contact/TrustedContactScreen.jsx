// Owner: Anansi. Sending is a MOCK: nothing is sent or opened in the messaging app (FR-TC-01 to 03).
// Contacts she adds live in the session (memory only). Production design: docs/architecture/trusted-contact.md
import { ArrowLeft, ArrowRight, BellRinging, PaperPlaneRight, Plus, Trash } from '@phosphor-icons/react';
import { useState } from 'react';
import { useSession } from '../../app/session.jsx';
import { ConsentGate } from '../../components/Consent.jsx';
import ScreenTools from '../../components/ScreenTools.jsx';
import { Badge, Banner, Button } from '../../components/ui.jsx';
import samples from '../../data/contacts.json';
import { TEMPLATES, makeContact, templateKey } from '../../lib/contact.js';
import { t } from '../../lib/i18n.js';
import ChoiceGroup from '../summary/ChoiceGroup.jsx';
import '../summary/summary.css';
import './contact.css';

export default function TrustedContactScreen() {
  const { session, update, go } = useSession();
  const tr = (key) => t(session.language, key);
  const mine = session.contacts;
  const all = [...mine, ...samples];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [contactId, setContactId] = useState(all[0].id);
  const [templateId, setTemplateId] = useState(TEMPLATES[0]);
  const [simulated, setSimulated] = useState(false);

  const contact = all.find((c) => c.id === contactId) ?? all[0];
  const choose = (set) => (value) => {
    set(value);
    setSimulated(false);
  };

  const add = (event) => {
    event.preventDefault();
    const next = makeContact(name, phone, `mine-${Date.now()}`);
    setInvalid(!next);
    if (!next) return;
    update({ contacts: [...mine, next] });
    choose(setContactId)(next.id);
    setName('');
    setPhone('');
  };

  return (
    <main className="sk">
      <div className="screen-head">
        <div>
          <h1>{tr('contact.title')}</h1>
          <p className="small muted">{tr('contact.demo')}</p>
        </div>
        <ScreenTools />
      </div>
      <Button variant="emergency" onClick={() => go('alarm')}>
        <BellRinging size={24} aria-hidden="true" /> {tr('alarm.title')}
      </Button>
      <ConsentGate choice="contact">
        <div className="two-col two-col-main">
          <div className="stack">
            <form className="card stack" onSubmit={add} noValidate>
              <h2>{tr('contact.add')}</h2>
              <div className="tc-fields">
                <label>{tr('contact.name')}
                  <input value={name} maxLength={40} autoComplete="off" onChange={(e) => setName(e.target.value)} />
                </label>
                <label>{tr('contact.phone')}
                  <input value={phone} type="tel" inputMode="tel" maxLength={20} autoComplete="off" onChange={(e) => setPhone(e.target.value)} />
                </label>
                <button type="submit" className="btn-primary"><Plus size={20} aria-hidden="true" /> {tr('contact.addButton')}</button>
              </div>
              {invalid && <p role="alert" className="small">{tr('contact.invalid')}</p>}
              <p className="small muted">{tr('contact.memory')}</p>
            </form>
            <ChoiceGroup
              name="contact"
              columns={1}
              legend={tr('contact.pick')}
              options={all.map((c) => ({ value: c.id, label: `${c.name} · ${c.phone}` }))}
              value={contact.id}
              onChange={choose(setContactId)}
            />
            {contact.added && (
              <div>
                <Button onClick={() => update({ contacts: mine.filter((c) => c.id !== contact.id) })}>
                  <Trash size={20} aria-hidden="true" /> {tr('contact.remove')}: {contact.name}
                </Button>
              </div>
            )}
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
      </ConsentGate>
      <div className="actions">
        <Button onClick={() => go('home')}>
          <ArrowLeft size={24} aria-hidden="true" /> {tr('help.back')}
        </Button>
        <Button variant="primary" onClick={() => go('ussd')}>
          {tr('contact.ussd')} <ArrowRight size={24} aria-hidden="true" />
        </Button>
      </div>
    </main>
  );
}
