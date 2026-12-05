import React from 'react';

export interface ToggleSwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  badge?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  /** Soft Paper (light) vs dark night theme. Defaults to true for backward compatibility. */
  isDark?: boolean;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  label,
  description,
  checked,
  onChange,
  badge,
  disabled = false,
  icon,
  isDark = true,
}) => {
  const isChecked = Boolean(checked);
  const statusLabel = badge || (isChecked ? '已开启' : '已关闭');

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      onClick={() => !disabled && onChange(!isChecked)}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onChange(!isChecked);
        }
      }}
      className={`p-3.5 rounded-xl border flex items-center justify-between gap-4 transition-all select-none cursor-pointer ${
        disabled
          ? isDark
            ? 'opacity-50 cursor-not-allowed border-slate-800 bg-slate-900/30'
            : 'opacity-50 cursor-not-allowed border-slate-200 bg-slate-50'
          : isChecked
          ? isDark
            ? 'border-sky-500/40 bg-sky-950/20 hover:border-sky-500/60'
            : 'border-sky-400 bg-sky-50 hover:border-sky-500'
          : isDark
          ? 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700'
          : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        {icon && (
          <div
            className={`p-2 rounded-lg shrink-0 mt-0.5 transition-colors ${
              isChecked
                ? 'bg-sky-500/20 text-sky-500'
                : isDark
                ? 'bg-slate-800 text-slate-400'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            {icon}
          </div>
        )}
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`font-semibold text-xs truncate ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {label}
            </span>
            <span
              data-testid="toggle-status"
              className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold border transition-colors ${
                isChecked
                  ? isDark
                    ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                    : 'bg-sky-50 text-sky-600 border-sky-200'
                  : isDark
                  ? 'bg-slate-800 text-slate-400 border-slate-700'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              {statusLabel}
            </span>
          </div>
          {description && (
            <p
              className={`text-[11px] leading-relaxed ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {description}
            </p>
          )}
        </div>
      </div>

      <div
        aria-hidden="true"
        className={`w-10 h-6 rounded-full transition-all duration-200 relative shrink-0 ${
          checked ? 'bg-sky-500' : isDark ? 'bg-slate-700' : 'bg-slate-300'
        }`}
      >
        <div
          className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 absolute top-1 left-1 shadow-sm ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </div>
    </div>
  );
};
