import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import AIAssistant from './components/AIAssistant';

import DashboardPage from './pages/DashboardPage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import ProgressPage from './pages/ProgressPage';
import AIAssistantPage from './pages/AIAssistantPage';

const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
  >
    {children}
  </motion.div>
);

const Layout = ({ children }) => (
  <>
    <Navbar />
    <PageTransition>{children}</PageTransition>
    <AIAssistant />
  </>
);

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={
          <PrivateRoute>
            <Layout><DashboardPage /></Layout>
          </PrivateRoute>
        } />
        <Route path="/courses" element={
          <PrivateRoute>
            <Layout><CoursesPage /></Layout>
          </PrivateRoute>
        } />
        <Route path="/courses/:id" element={
          <PrivateRoute>
            <Layout><CourseDetailPage /></Layout>
          </PrivateRoute>
        } />
        <Route path="/progress" element={
          <PrivateRoute>
            <Layout><ProgressPage /></Layout>
          </PrivateRoute>
        } />
        <Route path="/ai-assistant" element={
          <PrivateRoute>
            <Layout><AIAssistantPage /></Layout>
          </PrivateRoute>
        } />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AnimatedRoutes />
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
