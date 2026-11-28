import Modal from './Modal.jsx';
import ParentGate from './ParentGate.jsx';
import SendPreview from './SendPreview.jsx';
import { getProvider } from '../lib/providers/index.js';
import { effectiveModel } from '../lib/settings.js';

/**
 * Before any AI request: a grown-up passes the gate, then sees exactly what
 * will be sent and presses Send. Nothing is sent before that.
 */
export default function ApproveDialog({ settings, keyStore, request, unlocked, onUnlock, onSend, onClose }) {
  const provider = getProvider(settings.provider);
  const model = effectiveModel(settings);
  const apiKey = keyStore.get(provider.id);

  return (
    <Modal title={unlocked ? 'Check and send the story request' : 'Ask a grown-up'} onClose={onClose} wide={unlocked}>
      {!unlocked ? (
        <ParentGate
          settings={settings}
          onPass={onUnlock}
          onCancel={onClose}
          intro="Making a new story uses your AI provider. A grown-up needs to check the request first."
        />
      ) : (
        <div className="stack">
          <SendPreview
            provider={provider}
            model={model}
            maxTokens={settings.maxTokens}
            apiKey={apiKey}
            request={request}
            childName={settings.childName}
          />
          <div className="actions">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn primary" onClick={onSend} autoFocus>
              Send to {new URL(provider.origin).host}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
