import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminProvider } from '@/admin/AdminStore';
import { AuthProvider } from '@/contexts/AuthContext';
import { SiteDataProvider } from '@/lib/useSiteData';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { AdminGate } from '@/components/admin/AdminGate';
import About from './pages/About';
import AuthCallback from './pages/AuthCallback';
import AuthError from './pages/AuthError';
import Cases from './pages/Cases';
import Contact from './pages/Contact';
import DesignerApply from './pages/DesignerApply';
import DesignerDetail from './pages/DesignerDetail';
import Designers from './pages/Designers';
import Faq from './pages/Faq';
import Index from './pages/Index';
import Login from './pages/Login';
import Notices from './pages/Notices';
import Pricing from './pages/Pricing';
import Privacy from './pages/Privacy';
import Process from './pages/Process';
import Publish from './pages/Publish';
import Terms from './pages/Terms';
import WorkDetail from './pages/WorkDetail';
import Works from './pages/Works';
import AdminOverview from './pages/admin/AdminOverview';
import AdminDesigners from './pages/admin/AdminDesigners';
import AdminWorks from './pages/admin/AdminWorks';
import AdminDemands from './pages/admin/AdminDemands';
import AdminOrders from './pages/admin/AdminOrders';
import AdminSettlements from './pages/admin/AdminSettlements';
import AdminTickets from './pages/admin/AdminTickets';
import AdminLeads from './pages/admin/AdminLeads';
import AdminApplications from './pages/admin/AdminApplications';
import AdminNotices from './pages/admin/AdminNotices';
import AdminSettings from './pages/admin/AdminSettings';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

const AppRoutes = () => (
  <Routes>
    <Route element={<SiteLayout />}>
      <Route path="/" element={<Index />} />
      <Route path="/designers" element={<Designers />} />
      <Route path="/designers/:id" element={<DesignerDetail />} />
      <Route path="/cases" element={<Cases />} />
      <Route path="/works" element={<Works />} />
      <Route path="/works/:id" element={<WorkDetail />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/process" element={<Process />} />
      <Route path="/about" element={<About />} />
      <Route path="/faq" element={<Faq />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/designer-apply" element={<DesignerApply />} />
      <Route path="/publish" element={<Publish />} />
      <Route path="/guide" element={<Process />} />
      <Route path="/notices" element={<Notices />} />
      <Route path="/login" element={<Login />} />
    </Route>

    <Route
      path="/admin"
      element={
        <AdminGate>
          <AdminProvider>
            <AdminLayout />
          </AdminProvider>
        </AdminGate>
      }
    >
      <Route index element={<AdminOverview />} />
      <Route path="designers" element={<AdminDesigners />} />
      <Route path="works" element={<AdminWorks />} />
      <Route path="demands" element={<AdminDemands />} />
      <Route path="orders" element={<AdminOrders />} />
      <Route path="settlements" element={<AdminSettlements />} />
      <Route path="tickets" element={<AdminTickets />} />
      <Route path="leads" element={<AdminLeads />} />
      <Route path="applications" element={<AdminApplications />} />
      <Route path="notices" element={<AdminNotices />} />
      <Route path="settings" element={<AdminSettings />} />
    </Route>

    <Route path="/auth/callback" element={<AuthCallback />} />
    <Route path="/auth/error" element={<AuthError />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <AuthProvider>
        <BrowserRouter>
          <SiteDataProvider>
            <AppRoutes />
          </SiteDataProvider>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
export { AppRoutes };
