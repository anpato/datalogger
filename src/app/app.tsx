import { Route, Routes, useLocation } from 'react-router';
import { Navbar, NavbarNavLink } from '~/app/components/navbar';
import Index from '~/app/pages';
import AnalyzeIndex from '~/app/pages/analyze';
import Analyze$Id from '~/app/pages/analyze.$id';
import { UploadProvider } from '~/app/store/upload';

export default function App() {
  const location = useLocation();
  const navigationLinks: NavbarNavLink[] = [
    { href: '/', label: 'Home', active: location.pathname === '/' },
    {
      href: '/analyze',
      label: 'Analyze',
      active: location.pathname.includes('/analyze')
    }
  ];

  return (
    <UploadProvider>
      <Navbar navigationLinks={navigationLinks} />
      <main className="w-full p-4">
        <Routes>
          <Route index element={<Index />} />
          <Route path="analyze">
            <Route index element={<AnalyzeIndex />} />
            <Route path=":id" element={<Analyze$Id />} />
          </Route>
        </Routes>
      </main>
    </UploadProvider>
  );
}
