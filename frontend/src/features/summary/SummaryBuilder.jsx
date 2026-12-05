// Menus only (FR-SUM-02). The answers live in the parent's state and vanish when she leaves.
import { ArrowLeft, ArrowRight, ShieldCheck } from '@phosphor-icons/react';
import { useSession } from '../../app/session.jsx';
import ScreenTools from '../../components/ScreenTools.jsx';
import { Button } from '../../components/ui.jsx';
import directory from '../../data/directory.json';
import regions from '../../data/regions.json';
import { t } from '../../lib/i18n.js';
import { LANGUAGES } from '../../lib/languages.js';
import regionData from "../../data/regions.json";
import rules from "../../data/rules.json";
import { matchServices } from "../../lib/match.js";
import { normalizeRegions } from "../../lib/regionList.js";
import { OPTIONS, optionKey } from '../../lib/summary.js';
import ChoiceGroup from './ChoiceGroup.jsx';
import Fields from './Fields.jsx';


const regionList = normalizeRegions(regionData);
export default function SummaryBuilder({
  form,
  onChange,
  rows,
  onBack,
  onNext,
}) {
  const { session, update } = useSession();
  const tr = (key) => t(session.language, key);
  const set = (field) => (value) => onChange({ ...form, [field]: value });
  const skip = { value: "", label: tr("help.skip") };
  const menu = (field) =>
    OPTIONS[field].map((v) => ({ value: v, label: tr(optionKey[field](v)) }));
  const group = (field, { multiple = false, options, columns } = {}) => (
    <ChoiceGroup
      name={field}
      legend={tr(`summary.field.${field}`)}
      multiple={multiple}
      columns={columns}
      options={options ?? (multiple ? menu(field) : [...menu(field), skip])}
      value={form[field]}
      onChange={set(field)}
    />
  );
  // Same matching as the directory screen, so the centre menu is never empty by accident.
  const matched = matchServices(
    { ...session.triage, region: form.region || null },
    directory,
    rules,
  ).services;
  const centres = matched.length
    ? matched
    : directory.filter((s) => s.type !== "hotline");

  return (
    <main className="sk">
      <div className="screen-head">
        <div>
          <h1>{tr("summary.build.title")}</h1>
          <p className="muted">{tr("summary.build.intro")} · SYNTHETIC</p>
        </div>
        <ScreenTools audio="summary.build.intro" />
      </div>
      <div className="two-col two-col-main">
        <div className="stack">
          {group("happened", { multiple: true })}
          {group("when", { columns: 3 })}
          {group("risk", { multiple: true, columns: 3 })}
          {group("needs", { multiple: true })}
          {group("region", {
            columns: 3,
            options: [
              ...regionList.map((r) => ({
                value: r.id,
                label:
                  tr(`region.${r.id}`) !== `region.${r.id}`
                    ? tr(`region.${r.id}`)
                    : r.name,
              })),
              skip,
            ],
          })}
          {group("time")}
          {form.time && form.time !== "none" && group("way")}
          {group("language", {
            columns: 3,
            options: LANGUAGES.map((l) => ({ value: l.code, label: l.name })),
          })}
          {group("age", { columns: 3 })}
          <ChoiceGroup
            name="centre"
            legend={tr("summary.field.centre")}
            options={[
              ...centres.map((s) => ({ value: s.id, label: s.name })),
              { value: "", label: tr("help.skip") },
            ]}
            value={session.selectedServiceId ?? ""}
            onChange={(id) => update({ selectedServiceId: id || null })}
          />
        </div>
        <aside
          className="card stack preview"
          aria-label={tr("summary.preview")}
        >
          <div className="screen-head">
            <h2>{tr("summary.preview")}</h2>
            <span className="small muted">SYNTHETIC</span>
          </div>
          <div className="banner banner-info">
            <ShieldCheck size={24} aria-hidden="true" />
            <strong>{tr("summary.notSent")}</strong>
          </div>
          <Fields rows={rows} />
          <div className="actions">
            <Button onClick={onBack}>
              <ArrowLeft size={24} aria-hidden="true" /> {tr("help.back")}
            </Button>
            <Button variant="primary" onClick={onNext}>
              {tr("summary.next")} <ArrowRight size={24} aria-hidden="true" />
            </Button>
          </div>
        </aside>
      </div>
    </main>
  );
}
