// Drawn on the phone with the qrcode package. No server, no image request.
import QRCode from 'qrcode';

const QUIET = 4; // blank border scanners need

export default function QrCode({ text, label }) {
  const { size, data } = QRCode.create(text, { errorCorrectionLevel: 'M' }).modules;
  let path = '';
  data.forEach((dark, i) => {
    if (dark) path += `M${(i % size) + QUIET} ${Math.floor(i / size) + QUIET}h1v1h-1z`;
  });
  const total = size + QUIET * 2;
  return (
    <svg className="qr" viewBox={`0 0 ${total} ${total}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width={total} height={total} fill="var(--surface)" />
      <path d={path} fill="var(--text)" />
    </svg>
  );
}
