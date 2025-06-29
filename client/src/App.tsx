import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import Index from './Pages/Index';
import FCLBooking from './Pages/FCLBooking';
import LCLBooking from './Pages/LCLBooking';
import BookingSuccess from './Pages/BookingSuccess';
import Orders from './Pages/Orders';
import NotFound from './Pages/NotFound';
import Regsiter from '@/Pages/Register/RegisterUser';
import LoginUser from '@/Pages/LoginUser/LoginUser';

import { Provider } from './store/Provider';
import NoLogin from './Pages/NoLogin/NoLogin';
import ProviderDashboard from './Pages/provider/ProviderDashboard';
import ProviderInfo from './Pages/provider/ProviderInfo';
import ProviderVehicles from './Pages/provider/ProviderVehicles';
import ProviderOrders from './Pages/provider/ProviderOrders';
import ProviderPrices from './Pages/provider/ProviderPricing';
import StaffDashboard from './Pages/staff/StaffDashboard';
import StaffInfo from './Pages/staff/StaffInfo';
import StaffUnprocessedOrders from './Pages/staff/StaffUnprocessedOrders';
import StaffFCLPending from './Pages/staff/StaffFCLPending';
import StaffProcessedOrders from './Pages/staff/StaffProcessedOrders';
import AdminPricing from './Pages/admin/AdminPricing';
import AdminUsers from './Pages/admin/AdminUsers';
import AdminDashboard from './Pages/admin/AdminDashboard';
import UserProfile from './Pages/UserProfile';
import AdminOrder from './Pages/admin/AdminOrder';
import AdminProvider from './Pages/admin/AdminProvider';
import OperatorProfile from './Pages/OperatorProfile';
import AdminLayout from './components/admin/AdminLayout';
import ProviderLayout from './components/provider/ProviderLayout';
import StaffLayout from './components/staff/StaffLayout';
import PaymentSuccess from './Pages/PaymentSuccess';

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
                        <Route path="/operatorProfile" element={<OperatorProfile />} />
                        <Route path="/fcl-booking" element={<FCLBooking />} />
                        <Route path="/lcl-booking" element={<LCLBooking />} />
                        <Route path="/booking-success" element={<BookingSuccess />} />
                        <Route path="/orders" element={<Orders />} />
                        <Route path="/register" element={<Regsiter />} />
                        <Route path="/login" element={<LoginUser />} />
                        <Route path="/no-login" element={<NoLogin />} />
                        <Route path="/payment-success/:type/:id" element={<PaymentSuccess />} />
                        //// provider route
                        <Route path="/provider" element={<ProviderLayout children={''} />}>
                            <Route index element={<ProviderDashboard />} /> {/* Trang mặc định /provider */}
                            <Route path="info" element={<ProviderInfo />} />
                            <Route path="vehicles" element={<ProviderVehicles />} />
                            <Route path="orders" element={<ProviderOrders />} />
                            <Route path="pricing" element={<ProviderPrices />} />
                            <Route path="profile" element={<OperatorProfile />} />
                        </Route>
                        //// staff route
                        <Route path="/staff" element={<StaffLayout children={''} />}>
                            <Route index element={<StaffDashboard />} /> {/* Trang mặc định /staff */}
                            <Route path="info" element={<StaffInfo />} />
                            <Route path="unprocessed" element={<StaffUnprocessedOrders />} />
                            <Route path="fcl-pending" element={<StaffFCLPending />} />
                            <Route path="processed" element={<StaffProcessedOrders />} />
                        </Route>
                        //// admin route
                        <Route path="/admin" element={<AdminLayout children={''} />}>
                            <Route index element={<AdminDashboard />} /> {/* <- Đây là key! */}
                            <Route path="users" element={<AdminUsers />} />
                            <Route path="pricing" element={<AdminPricing />} />
                            <Route path="orders" element={<AdminOrder />} />
                            <Route path="providers" element={<AdminProvider />} />
                            <Route path="profile" element={<OperatorProfile />} />
                        </Route>
                        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </BrowserRouter>
            </TooltipProvider>
        </Provider>
    </QueryClientProvider>
);

export default App;
