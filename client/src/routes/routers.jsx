import App from '../App';
import LoginUser from '../Pages/LoginUser/LoginUser';
import RegisterUser from '../Pages/Register/RegisterUser';
import Booking from '../Pages/Booking/Booking';
import Staff from '../Pages/Staff/Staff';
import DashBroad from '../Pages/Admin/Dashborad';

export const publicRoutes = [
    { path: '/', component: <App /> },
    { path: '/register', component: <RegisterUser /> },
    { path: '/login', component: <LoginUser /> },
    { path: '/booking', component: <Booking /> },
    { path: '/staff', component: <Staff /> },
    { path: '/admin', component: <DashBroad /> },
];
