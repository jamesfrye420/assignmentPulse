import { AlertTriangle, X } from 'lucide-react';

const ConfirmModal = ({ isOpen, title, message, confirmLabel, onConfirm, onCancel, danger }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-shell">
      <div className="modal-backdrop" onClick={onCancel} />
      <div className="modal-panel">
        <div className="modal-panel__header">
          <div className="flex items-start gap-3">
            {danger && (
              <div className="modal-alert">
                <AlertTriangle size={20} />
              </div>
            )}
            <div>
              <h3 className="modal-panel__title">{title}</h3>
              <p className="modal-panel__body">{message}</p>
            </div>
          </div>
          <button onClick={onCancel} className="ui-icon-button" aria-label="Close dialog">
            <X size={20} />
          </button>
        </div>

        <div className="modal-panel__actions">
          <button onClick={onCancel} className="ui-button--ghost">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={danger ? 'ui-button--danger' : 'ui-button'}
          >
            {confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
