import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider, App as AntdApp } from 'antd';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import AppLayout from './components/AppLayout';

import LoginPage        from './pages/LoginPage';
import DashboardPage    from './pages/DashboardPage';
import MastersPage      from './pages/MastersPage';
import ProgramsPage     from './pages/ProgramsPage';
import ApplicantsPage   from './pages/ApplicantsPage';
import AdmissionsPage   from './pages/AdmissionsPage';
import UnauthorizedPage from './pages/UnauthorizedPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } }
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ConfigProvider theme={{ token: { colorPrimary: '#1677ff', borderRadius: 8 } }}>
      <AntdApp>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                <Route path="/dashboard"  element={<DashboardPage />} />
                <Route path="/masters"    element={<ProtectedRoute roles={['admin']}><MastersPage /></ProtectedRoute>} />
                <Route path="/programs"   element={<ProtectedRoute roles={['admin','officer']}><ProgramsPage /></ProtectedRoute>} />
                <Route path="/applicants" element={<ProtectedRoute roles={['admin','officer']}><ApplicantsPage /></ProtectedRoute>} />
                <Route path="/admissions" element={<ProtectedRoute roles={['admin','officer']}><AdmissionsPage /></ProtectedRoute>} />
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </AntdApp>
    </ConfigProvider>
  </QueryClientProvider>
);

export default App;