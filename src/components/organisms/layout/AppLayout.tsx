import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { ToastContainer } from '@/components/molecules/ToastContainer';

export function AppLayout() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f4f7fb]">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto px-8 py-6">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
