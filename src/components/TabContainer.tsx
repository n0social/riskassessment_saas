import React, { useState } from 'react';
import styles from './TabContainer.module.css';

interface TabProps {
  label: string;
  children: React.ReactNode;
}

const Tab: React.FC<TabProps> = ({ children }) => {
  return <div className={styles.tabContent}>{children}</div>;
};

interface TabContainerProps {
  children: React.ReactElement<TabProps>[];
}

const TabContainer: React.FC<TabContainerProps> = ({ children }) => {
  const [activeTab, setActiveTab] = useState(children[0]?.props.label || '');

  const handleClick = (newTab: string) => {
    setActiveTab(newTab);
  };

  return (
    <div className={styles.tabContainer}>
      <div className={styles.tabList}>
        {children.map((child) => (
          <button
            key={child.props.label}
            className={`${styles.tabListItem} ${activeTab === child.props.label ? styles.tabListItemActive : ''}`}
            onClick={() => handleClick(child.props.label)}
          >
            {child.props.label}
          </button>
        ))}
      </div>
      <div className={styles.tabContentContainer}>
        {children.map((child) => {
          if (child.props.label === activeTab) {
            return child;
          }
          return null;
        })}
      </div>
    </div>
  );
};

export { Tab, TabContainer };