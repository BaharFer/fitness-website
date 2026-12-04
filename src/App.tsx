import { useLayoutEffect, type ReactNode } from 'react';
import { Link, Routes, Route, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Activity } from 'lucide-react';
import { LanguageButton, LanguageProvider } from './language';
import { useLanguage } from './useLanguage';
import Home from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

function AccountPage({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  const reduced = useReducedMotion();
  return <motion.div className="lift-account" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .22 }}>
    <header className="lift-account-header"><Link className="lift-brand" to="/"><span><Activity size={21} /></span> {language === "fa" ? "لیفت‌فرم" : "LIFTFORM"}</Link><LanguageButton /></header>
    {children}
  </motion.div>;
}

export default function App() {
  const { pathname } = useLocation();
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <LanguageProvider>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<AccountPage key="login"><Login /></AccountPage>} />
      <Route path="/register" element={<AccountPage key="register"><Register /></AccountPage>} />
    </Routes>
    </LanguageProvider>
  );
}
