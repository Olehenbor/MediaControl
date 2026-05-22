
import React, { useState } from 'react';
import MainLayout from './components/construction/MainLayout';
import Dashboard from './components/construction/views/Dashboard';
import ProjectList from './components/construction/views/ProjectList';
import Tasks from './components/construction/views/Tasks';
import Resources from './components/construction/views/Resources';
import Archive from './components/construction/views/Archive';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('DASHBOARD');

  const renderContent = () => {
    switch (activeTab) {
      case 'PROJECTS':
        return <ProjectList />;
      case 'TASKS':
        return <Tasks />;
      case 'RESOURCES':
        return <Resources />;
      case 'ARCHIVE':
        return <Archive />;
      case 'DASHBOARD':
      default:
        return <Dashboard />;
    }
  };

  return (
    <MainLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </MainLayout>
  );
};

export default App;
