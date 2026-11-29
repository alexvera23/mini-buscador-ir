import { useState } from 'react';
import MainLayout from './layouts/MainLayout';
import SearchPage from './pages/SearchPage';
import GraphPage from './pages/GraphPage';
import EvaluationPage from './pages/EvaluationPage';
import StatsPage from './pages/StatsPage';
import DocumentModal from './components/DocumentModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('search');
  const [selectedDocId, setSelectedDocId] = useState(null);

  return (
    <MainLayout activeTab={activeTab} onChangeTab={setActiveTab}>
      {activeTab === 'search' && <SearchPage onOpenDoc={setSelectedDocId} />}
      {activeTab === 'graph' && <GraphPage onOpenDoc={setSelectedDocId} />}
      {activeTab === 'evaluation' && <EvaluationPage />}
      {activeTab === 'stats' && <StatsPage onOpenDoc={setSelectedDocId} />}

      <DocumentModal
        docId={selectedDocId}
        onClose={() => setSelectedDocId(null)}
        onSelectDoc={setSelectedDocId}
      />
    </MainLayout>
  );
}