// Menus only (FR-SUM-02). The answers live in the parent's state and vanish when she leaves.
import { useSession } from '../../app/session.jsx';
import AudioButton from '../../components/AudioButton.jsx';
import { Badge, Banner, Button } from '../../components/ui.jsx';
import directory from '../../data/directory.json';
import regions from '../../data/regions.json';
import { t } from '../../lib/i18n.js';
import { LANGUAGES } from '../../lib/languages.js';
import { OPTIONS, optionKey } from '../../lib/summary.js';
import ChoiceGroup from './ChoiceGroup.jsx';

export default function SummaryBuilder({ form, onChange, lines, onBack, onNext }) {
  const { session, update, go } = useSession();
  const tr = (key) => t(session.language, key);
  const set = (field) => (value) => onChange({ ...form, [field]: value });
  const skip = { value: '', label: tr('help.skip') };
  const menu = (field) => OPTIONS[field].map((v) => ({ value: v, label: tr(optionKey[field](v)) }));
  const group = (field, { multiple = false, options } = {}) => (
    <ChoiceGroup
      name={field}
      legend={tr(`summary.field.${field}`)}
      multiple={multiple}
      options={options ?? (multiple ? menu(field) : [...menu(field), skip])}
      value={form[field]}
      onChange={set(field)}
    />
  );
  const centres = directory.filter((s) => s.type !== 'hotline' && (!form.region || s.region === form.region));

  return (
    <main className="stack">
      <h1>{tr('summary.build.title')}</h1>
      <p>{tr('summary.build.intro')}</p>
      <div className="row">
        <AudioButton k="summary.build.intro" />
        <Button onClick={() => go('danger')}>{tr('help.talk')}</Button>
      </div>
      <div className="two-col two-col-main">
        <div className="stack">
          {group('happened', { multiple: true })}
          {group('when')}
          {group('risk', { multiple: true })}
          {group('needs', { multiple: true })}
          {group('region', { options: [...regions.map((r) => ({ value: r, label: r })), skip] })}
          {group('time')}
          {form.time && form.time !== 'none' && group('way')}
          {group('language', { options: LANGUAGES.map((l) => ({ value: l.code, label: l.name })) })}
          {group('age')}
          <ChoiceGroup
            name="centre"
            legend={tr('summary.field.centre')}
            options={[...centres.map((s) => ({ value: s.id, label: s.name })), { value: '', label: tr('help.skip') }]}
            value={session.selectedServiceId ?? ''}
            onChange={(id) => update({ selectedServiceId: id || null })}
          />
        </div>
        <aside className="card stack" aria-label={tr('summary.preview')}>
          <h2>{tr('summary.preview')}</h2>
          <div><Badge>SYNTHETIC</Badge></div>
          {lines.map((line) => <p key={line}>{line}</p>)}
          <Banner>{tr('summary.notSent')}</Banner>
        </aside>
      </div>
      <div className="row">
        <Button onClick={onBack}>{tr('help.back')}</Button>
        <Button variant="primary" onClick={onNext}>{tr('summary.next')}</Button>
      </div>
    </main>
  );
}
