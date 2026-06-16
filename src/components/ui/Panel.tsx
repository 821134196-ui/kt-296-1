import React from 'react';

interface PanelProps {
  title?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  headerActions?: React.ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}

export const Panel: React.FC<PanelProps> = ({
  title,
  icon,
  children,
  className = '',
  headerActions,
  collapsible = false,
  defaultCollapsed = false
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState(defaultCollapsed);

  return (
    <div className={`glass-panel rounded-xl overflow-hidden ${className}`}>
      {(title || headerActions) && (
        <div
          className={`flex items-center justify-between px-4 py-3 border-b border-primary-700/50 ${collapsible ? 'cursor-pointer' : ''}`}
          onClick={() => collapsible && setIsCollapsed(!isCollapsed)}
        >
          <div className="flex items-center gap-2">
            {icon && <span className="text-accent-400">{icon}</span>}
            {title && (
              <h3 className="text-sm font-semibold text-primary-100">{title}</h3>
            )}
            {collapsible && (
              <span
                className={`text-primary-400 transition-transform duration-200 ${isCollapsed ? '' : 'rotate-180'}`}
              >
                ▼
              </span>
            )}
          </div>
          {headerActions && (
            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              {headerActions}
            </div>
          )}
        </div>
      )}
      {!isCollapsed && <div className="p-4">{children}</div>}
    </div>
  );
};
