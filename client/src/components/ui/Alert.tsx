import { ReactNode } from 'react';

interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  onClose?: () => void;
  children?: ReactNode;
}

const styles = {
  success: 'bg-green-50 border-green-400 text-green-800',
  error: 'bg-red-50 border-red-400 text-red-800',
  warning: 'bg-yellow-50 border-yellow-400 text-yellow-800',
  info: 'bg-blue-50 border-blue-400 text-blue-800',
};

const icons = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
};

export function Alert({ type, message, onClose, children }: AlertProps) {
  return (
    <div className={`border-l-4 p-4 rounded ${styles[type]} flex justify-between items-start`}>
      <div className="flex gap-3">
        <span className="text-xl font-bold">{icons[type]}</span>
        <div>
          <p className="font-medium">{message}</p>
          {children && <div className="mt-2 text-sm">{children}</div>}
        </div>
      </div>
      {onClose && (
        <button onClick={onClose} className="text-current hover:opacity-70 text-xl">×</button>
      )}
    </div>
  );
}