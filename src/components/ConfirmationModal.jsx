import React from 'react';
import './ConfirmationModal.css'; // Assuming styles for centering and dimming

/**
 * Reusable Confirmation Modal for critical actions.
 * Centered on screen with a dimmed background.
 */
export default function ConfirmationModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  description, 
  confirmText = 'Confirm', 
  isDangerous = false 
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className={isDangerous ? 'text-red' : ''}>{title}</h3>
        </div>
        <div className="modal-body">
          <p>{description}</p>
        </div>
        <div className="modal-footer">
          <button className="secondary ghost" onClick={onClose}>Cancel</button>
          <button 
            className={isDangerous ? 'danger' : 'primary'} 
            onClick={async () => {
              await onConfirm();
              onClose();
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}