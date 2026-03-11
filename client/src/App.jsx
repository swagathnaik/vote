import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import VoterDashboard from './pages/VoterDashboard';
import ElectionPage from './pages/ElectionPage';
import ResultsPage from './pages/ResultsPage';
import { useWeb3 } from './context/Web3Context';
import './App.css';

export default function App() {
  const { error, setError, isCorrectNetwork, account } = useWeb3();

  return (
    <div className="app">
      <Navbar />

      {error && (
        <div className="container" style={{ paddingBottom: 0 }}>
          <div className="alert alert-error" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{error}</span>
            <button className="btn-secondary" onClick={() => setError(null)} style={{ padding: '4px 12px', fontSize: '0.8rem' }}>
              Dismiss
            </button>
          </div>
        </div>
      )}

      {account && !isCorrectNetwork && (
        <div className="container" style={{ paddingBottom: 0 }}>
          <div className="alert alert-error">
            Wrong network detected. Please switch to the Hardhat Localhost network (Chain ID: 31337).
          </div>
        </div>
      )}

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/voter" element={<VoterDashboard />} />
          <Route path="/election/:address" element={<ElectionPage />} />
          <Route path="/results/:address" element={<ResultsPage />} />
        </Routes>
      </main>

      <footer className="footer">
        <div className="container">
          <p>Decentralized Voting System — Powered by Ethereum Smart Contracts</p>
        </div>
      </footer>
    </div>
  );
}
