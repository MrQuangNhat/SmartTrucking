import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import Index from './pages/Index';
import FCLBooking from './pages/FCLBooking';
import LCLBooking from './pages/LCLBooking';
import BookingSuccess from './pages/BookingSuccess';
import Orders from './pages/Orders';
import NotFound from './pages/NotFound';
import Regsiter from '@/pages/Register/RegisterUser';
import LoginUser from '@/pages/LoginUser/LoginUser';

import { Provider } from './store/Provider';
import NoLogin from './pages/NoLogin/NoLogin';
import ProviderDashboard from './pages/provider/ProviderDashboard';
import ProviderInfo from './pages/provider/ProviderInfo';
import ProviderVehicles from './pages/provider/ProviderVehicles';
import ProviderOrders from './pages/provider/ProviderOrders';
import ProviderPrices from './pages/provider/ProviderPricing';
import StaffDashboard from './pages/staff/StaffDashboard';
import StaffInfo from './pages/staff/StaffInfo';
import StaffUnprocessedOrders from './pages/staff/StaffUnprocessedOrders';
import StaffFCLPending from './pages/staff/StaffFCLPending';
import StaffProcessedOrders from './pages/staff/StaffProcessedOrders';
import AdminPricing from './pages/admin/AdminPricing';
import AdminUsers from './pages/admin/AdminUsers';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserProfile from './pages/UserProfile';
import AdminOrder from './pages/admin/AdminOrder';
import AdminProvider from './pages/admin/AdminProvider';

const queryClient = new QueryClient();

const App = () => (
    <QueryClientProvider client={queryClient}>
        <Provider>
            <TooltipProvider>
                <Toaster />
                <Sonner />
                <BrowserRouter>
                    <Routes>
                        <Route path="/" element={<Index />} />
                        <Route path="/profile" element={<UserProfile />} />
                        <Route path="/fcl-booking" element={<FCLBooking />} />
                        <Route path="/lcl-booking" element={<LCLBooking />} />
                        <Route path="/booking-success" element={<BookingSuccess />} />
                        <Route path="/orders" element={<Orders />} />
                        <Route path="/register" element={<Regsiter />} />
                        <Route path="/login" element={<LoginUser />} />
                        <Route path="/no-login" element={<NoLogin />} />
                        //// provider route
                        <Route path="/provider" element={<ProviderDashboard />} />
                        <Route path="/provider/info" element={<ProviderInfo />} />
                        <Route path="/provider/vehicles" element={<ProviderVehicles />} />
                        <Route path="/provider/orders" element={<ProviderOrders />} />
                        <Route path="/provider/pricing" element={<ProviderPrices />} />
                        //// staff route
                        <Route path="/staff" element={<StaffDashboard />} />
                        <Route path="/staff/info" element={<StaffInfo />} />
                        <Route path="/staff/unprocessed" element={<StaffUnprocessedOrders />} />
                        <Route path="/staff/fcl-pending" element={<StaffFCLPending />} />
                        <Route path="/staff/processed" element={<StaffProcessedOrders />} />
                        //// admin route
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/admin/users" element={<AdminUsers />} />
                        <Route path="/admin/pricing" element={<AdminPricing />} />
                        <Route path="/admin/orders" element={<AdminOrder />} />
                        <Route path="/admin/providers" element={<AdminProvider />} />
                        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </BrowserRouter>
            </TooltipProvider>
        </Provider>
    </QueryClientProvider>
);

export default App;
