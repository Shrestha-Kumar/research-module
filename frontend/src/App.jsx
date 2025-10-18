// import React from 'react';
// import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// import { Toaster } from 'react-hot-toast';
// import { useAuthStore } from './store/authStore';

// // Pages
// import LandingPage from './pages/LandingPage';
// import Login from './pages/Login';
// import Register from './pages/Register';
// import ScholarDashboard from './pages/scholar/Dashboard';
// import GuideDashboard from './pages/guide/Dashboard';
// import AdminDashboard from './pages/admin/Dashboard';

// // Protected Route Component with DEBUG
// const ProtectedRoute = ({ children, allowedRoles }) => {
//   const { isAuthenticated, user } = useAuthStore();

//   // DEBUG: Log authentication status
//   console.log('🔐 Protected Route Check:');
//   console.log('  - Is Authenticated:', isAuthenticated);
//   console.log('  - User:', user);
//   console.log('  - User Role:', user?.role);
//   console.log('  - Allowed Roles:', allowedRoles);

//   if (!isAuthenticated) {
//     console.log('❌ Not authenticated, redirecting to /login');
//     return <Navigate to="/login" replace />;
//   }

//   if (allowedRoles && !allowedRoles.includes(user?.role)) {
//     console.log('❌ Role not allowed, redirecting to /');
//     console.log(`   User role "${user?.role}" not in [${allowedRoles.join(', ')}]`);
//     return <Navigate to="/" replace />;
//   }

//   console.log('✅ Access granted!');
//   return children;
// };

// function App() {
//   return (
//     <Router>
//       <Toaster position="top-right" />
//       <Routes>
//         {/* Public Routes */}
//         <Route path="/" element={<LandingPage />} />
//         <Route path="/login" element={<Login />} />
//         <Route path="/register" element={<Register />} />

//         {/* Scholar Routes */}
//         <Route
//           path="/scholar/*"
//           element={
//             <ProtectedRoute allowedRoles={['scholar']}>
//               <ScholarDashboard />
//             </ProtectedRoute>
//           }
//         />

//         {/* Guide Routes */}
//         <Route
//           path="/guide/*"
//           element={
//             <ProtectedRoute allowedRoles={['guide']}>
//               <GuideDashboard />
//             </ProtectedRoute>
//           }
//         />

//         {/* Admin Routes - Allow both dept_admin and inst_admin */}
//         <Route
//           path="/admin/*"
//           element={
//             <ProtectedRoute allowedRoles={['dept_admin', 'inst_admin', 'admin']}>
//               <AdminDashboard />
//             </ProtectedRoute>
//           }
//         />

//         {/* 404 Route */}
//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </Router>
//   );
// }

// export default App;
// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ScholarDashboard from './pages/scholar/Dashboard';
import GuideDashboard from './pages/guide/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Scholar Routes */}
        <Route
          path="/scholar/*"
          element={
            <ProtectedRoute allowedRoles={['scholar']}>
              <ScholarDashboard />
            </ProtectedRoute>
          }
        />

        {/* Guide Routes */}
        <Route
          path="/guide/*"
          element={
            <ProtectedRoute allowedRoles={['guide']}>
              <GuideDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={['admin', 'dept_admin', 'inst_admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;