import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { MeetingMode } from './pages/MeetingMode';
import { ContextVault } from './pages/ContextVault';
import { ProofOfWork } from './pages/ProofOfWork';
import { MessageRiskGuard } from './pages/MessageRiskGuard';
import { Settings } from './pages/Settings';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<MeetingMode />} />
          <Route path="/context" element={<ContextVault />} />
          <Route path="/proof" element={<ProofOfWork />} />
          <Route path="/risk" element={<MessageRiskGuard />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;

