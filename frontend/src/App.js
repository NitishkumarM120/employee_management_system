import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import AddEmployee from './pages/AddEmployee';
import MLModule from './pages/MLModule';
import Layout from './components/Layout'; // ← Use the modular Layout!

// Private Route Component
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" replace />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      {/* Dashboard Routes */}
      <Route path="/dashboard" element={
        <PrivateRoute>
          <Layout>
            <Dashboard />
          </Layout>
        </PrivateRoute>
      } />
      
      {/* Employees Routes */}
      <Route path="/employees" element={
        <PrivateRoute>
          <Layout>
            <Employees />
          </Layout>
        </PrivateRoute>
      } />
      <Route path="/employees/add" element={
        <PrivateRoute>
          <Layout>
            <AddEmployee />
          </Layout>
        </PrivateRoute>
      } />
      <Route path="/employees/:id" element={
        <PrivateRoute>
          <Layout>
            <AddEmployee />
          </Layout>
        </PrivateRoute>
      } />
      
      {/* ML Module */}
      <Route path="/ml" element={
        <PrivateRoute>
          <Layout>
            <MLModule />
          </Layout>
        </PrivateRoute>
      } />
      
      {/* Redirects */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;