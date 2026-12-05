// Owner: Anansi. One-page notice. It must match the data inventory in spec section 10.
import { useSession } from "../../app/session.jsx";
import { t } from "../../lib/i18n.js";
import ScreenTools from "../../components/ScreenTools.jsx";
import { Button } from "../../components/ui.jsx";

const ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function PrivacyNotice({ onBack }) {
  const { session } = useSession();
  const tr = (key) => t(session.language, key);
  return (
    <main className="sk page">
      <div className="screen-head">
        <h1>{tr("privacy.title")}</h1>
        <ScreenTools audio="privacy.all" talk={false} />
      </div>
      <p>{tr("privacy.intro")}</p>
      <dl className="card stack facts">
        {ROWS.map((n) => (
          <div key={n}>
            <dt>{tr(`privacy.row${n}.item`)}</dt>
            <dd>{tr(`privacy.row${n}.detail`)}</dd>
          </div>
        ))}
      </dl>
      <p className="small muted">{tr("privacy.synthetic")}</p>
      <div className="row">
        <Button variant="primary" onClick={onBack}>
          {tr("privacy.back")}
        </Button>
      </div>
    </main>
  );
}
