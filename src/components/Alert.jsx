export default function Alert({ type = 'info', message, onClose }) {
  if (!message) return null;
  return (
    <div className={`alert ${type}`}>
      <span>{message}</span>
      {onClose && <button onClick={onClose} aria-label="Close message">×</button>}
    </div>
  );
}
