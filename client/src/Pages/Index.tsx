import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import ServicesSection from '@/components/ServicesSection';
import AboutSection from '@/components/AboutSection';
import Footer from '@/components/Footer';
import { useStore } from '@/hooks/useStore';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';

const Index = () => {
    const navigate = useNavigate();

    const dataUser = Cookies.get('logged');

    useEffect(() => {
        if (!Cookies.get('logged')) {
            navigate('/no-login');
        }
    }, [dataUser]);

    return (
        <div className="min-h-screen">
            <Header />
            <HeroSection />
            <ServicesSection />
            <AboutSection />
            <Footer />
        </div>
    );
};

export default Index;
