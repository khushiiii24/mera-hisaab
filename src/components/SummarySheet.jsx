import { CloseIcon, DownloadIcon, ShareIcon } from './Icons.jsx';
import { langAttr } from '../lib/view.js';

export default function SummarySheet({ sheet, L, lang, onShare, onDownload, onClose }) {
  return (
    <div className={`sheet-wrap sheet-wrap--card${sheet.open ? ' is-open' : ''}`} aria-hidden={!sheet.open}>
      <button type="button" className="sheet-backdrop" tabIndex={-1} aria-label="Close" onClick={onClose} />
      <div className="sheet sheet--card" role="dialog" aria-modal="true" lang={langAttr(lang)}>
        <div className="sheet-handle" />
        <button type="button" className="icon-btn icon-btn--plain sheet-x" onClick={onClose} aria-label={L.close}>
          <CloseIcon size={22} />
        </button>
        <div className="card-frame">
          {sheet.url ? <img src={sheet.url} alt="Mera Hisaab summary card" /> : <div className="card-loading" />}
        </div>
        <div className="card-actions">
          <button type="button" className="btn btn--primary" onClick={onShare} disabled={!sheet.blob}>
            <ShareIcon size={20} />
            <span>{L.share}</span>
          </button>
          <button type="button" className="btn btn--ghost" onClick={onDownload} disabled={!sheet.blob}>
            <DownloadIcon size={20} />
            <span>{L.download}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
