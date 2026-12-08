import React, { createContext, useContext, useState } from 'react';
import { cn } from '../../utils';

interface TabsContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

interface TabsProps {
  defaultTab: string;
  children: React.ReactNode;
  className?: string;
  onChange?: (tab: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ defaultTab, children, className, onChange }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    onChange?.(tab);
  };

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab: handleTabChange }}>
      <div className={cn('w-full', className)}>{children}</div>
    </TabsContext.Provider>
  );
};

interface TabListProps {
  children: React.ReactNode;
  className?: string;
}

export const TabList: React.FC<TabListProps> = ({ children, className }) => (
  <div
    className={cn(
      'flex items-center gap-1 border-b border-surface-border overflow-x-auto no-scrollbar',
      className
    )}
    role="tablist"
  >
    {children}
  </div>
);

interface TabProps {
  id: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  count?: number;
}

export const Tab: React.FC<TabProps> = ({ id, children, icon, count }) => {
  const context = useContext(TabsContext);
  if (!context) throw new Error('Tab must be used within Tabs');

  const { activeTab, setActiveTab } = context;
  const isActive = activeTab === id;

  return (
    <button
      role="tab"
      aria-selected={isActive}
      className={cn(
        'flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all duration-150 border-b-2 -mb-px',
        isActive
          ? 'border-rose text-rose'
          : 'border-transparent text-ink-muted hover:text-ink hover:border-pink-soft'
      )}
      onClick={() => setActiveTab(id)}
    >
      {icon && <span className="w-4 h-4">{icon}</span>}
      {children}
      {count !== undefined && (
        <span
          className={cn(
            'inline-flex items-center justify-center w-5 h-5 rounded-full text-xs',
            isActive ? 'bg-blush text-rose' : 'bg-surface-raised text-ink-muted'
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
};

interface TabPanelProps {
  id: string;
  children: React.ReactNode;
  className?: string;
}

export const TabPanel: React.FC<TabPanelProps> = ({ id, children, className }) => {
  const context = useContext(TabsContext);
  if (!context) throw new Error('TabPanel must be used within Tabs');

  if (context.activeTab !== id) return null;

  return (
    <div role="tabpanel" className={cn('animate-fade-in', className)}>
      {children}
    </div>
  );
};
