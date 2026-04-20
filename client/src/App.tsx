import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { PrivateRoute } from './components/PrivateRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import ManagerPanel from './pages/ManagerPanel';
import AgentPanel from './pages/AgentPanel';
import Leads from './pages/Leads';
import Properties from './pages/Properties';
import PropertyDetail from './pages/PropertyDetail';
import Deals from './pages/Deals';
import Reports from './pages/Reports';
import FollowUps from './pages/FollowUps';
import SettingsPage from './pages/Settings';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* All private routes share the Layout (Sidebar + TopBar + content area) */}
          <Route element={
            <PrivateRoute allowedRoles={['ADMIN', 'MANAGER', 'AGENT']}>
              <Layout />
            </PrivateRoute>
          }>
            <Route path="/admin" element={
              <PrivateRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </PrivateRoute>
            } />

            <Route path="/manager" element={
              <PrivateRoute allowedRoles={['ADMIN', 'MANAGER']}>
                <ManagerPanel />
              </PrivateRoute>
            } />

            <Route path="/agent" element={<AgentPanel />} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/properties" element={<Properties />} />
            <Route path="/properties/:id" element={<PropertyDetail />} />
            <Route path="/deals" element={<Deals />} />
            <Route path="/follow-ups" element={<FollowUps />} />

            <Route path="/reports" element={
              <PrivateRoute allowedRoles={['ADMIN', 'MANAGER']}>
                <Reports />
              </PrivateRoute>
            } />

            <Route path="/settings" element={
              <PrivateRoute allowedRoles={['ADMIN']}>
                <SettingsPage />
              </PrivateRoute>
            } />
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
