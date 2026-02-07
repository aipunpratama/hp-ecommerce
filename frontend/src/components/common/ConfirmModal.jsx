import { useState } from 'react';

const ConfirmModal = ({ isOpen, title, message, confirmText = 'Ya, Lanjutkan', cancelText = 'Batal', variant = 'danger', onConfirm, onCancel }) => {
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      icon: '⚠️',
      button: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
    },
    warning: {
      icon: '🗑️',
      button: 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500',
    },
    info: {
      icon: 'ℹ️',
      button: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500',
    },
  };

  const style = variantStyles[variant] || variantStyles.danger;

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await onConfirm();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 animate-in">
        {/* Icon */}
        <div className="text-center mb-4">
          <span className="text-5xl block mb-3">{style.icon}</span>
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-500 mt-2">{message}</p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="btn-secondary flex-1"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading}
            className={`flex-1 text-white font-semibold py-2.5 px-6 rounded-lg transition-all duration-200
                       focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer
                       disabled:opacity-50 disabled:cursor-not-allowed ${style.button}`}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Proses...
              </span>
            ) : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;