import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ReportLost from './pages/ReportLost';
import ReportFound from './pages/ReportFound';
import Notifications from './pages/Notifications';
import MyItems from './pages/MyItems';
import Profile from './pages/Profile';
import Verify from './pages/Verify';
import Chat from './pages/Chat';
import BottomNav from './components/BottomNav';
import './index.css';

// ✅ Reads token fresh on every route change
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
};

// ✅ Hides BottomNav on auth/utility pages
const Layout = () => {
  const location = useLocation();
  const hideNav = ['/login', '/register', '/chat', '/verify'].includes(location.pathname);
  return !hideNav ? <BottomNav /> : null;
};

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/report-lost" element={<PrivateRoute><ReportLost /></PrivateRoute>} />
        <Route path="/report-found" element={<PrivateRoute><ReportFound /></PrivateRoute>} />
        <Route path="/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
        <Route path="/my-items" element={<PrivateRoute><MyItems /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/verify" element={<PrivateRoute><Verify /></PrivateRoute>} />
        <Route path="/chat" element={<PrivateRoute><Chat /></PrivateRoute>} />
      </Routes>
      <Layout />
    </BrowserRouter>
  );
}

export default App;
