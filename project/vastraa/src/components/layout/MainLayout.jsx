import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import ToastContainer from '../common/ToastContainer';
import AuthModal from '../auth/AuthModal';

export default function MainLayout() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-ivory text-royal-black">
      <Navbar onOpenAuth={() => setAuthModalOpen(true)} />

      <main key={pathname} className="flex-1 w-full min-w-0 page-enter">
        <Outlet context={{ openAuthModal: () => setAuthModalOpen(true) }} />
      </main>

      <Footer />
      <CartDrawer />
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <ToastContainer />
    </div>
  );
}
