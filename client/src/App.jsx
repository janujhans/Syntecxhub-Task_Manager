import { Transition } from "@headlessui/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { IoMdClose } from "react-icons/io";
import { FiMoon, FiSun } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { Navbar, Sidebar } from "./components";
import {
  Admin,
  Calendar,
  Dashboard,
  Login,
  ResetPassword,
  TaskDetail,
  Tasks,
  Trash,
  Users,
  StatusPage,
} from "./pages";
import { setOpenSidebar } from "./redux/slices/authSlice";

function Layout({ theme, onToggleTheme }) {
  const { user, isSidebarCollapsed } = useSelector((state) => state.auth);
  const location = useLocation();

  return user ? (
    <div className='w-full min-h-screen flex flex-col md:flex-row'>
      <div
        className={`min-h-screen bg-[#e2e8f0] dark:bg-[#0b1220] border-r border-[#cbd5e1] dark:border-[#334155] sticky top-0 hidden md:block transition-all duration-300 ease-in-out overflow-hidden ${
          isSidebarCollapsed ? "md:w-20" : "md:w-72 lg:w-80"
        }`}
      >
        <Sidebar collapsed={isSidebarCollapsed} />
      </div>

      <MobileSidebar />

      <div className='flex-1 min-w-0 overflow-y-auto'>
        <Navbar
          theme={theme}
          onToggleTheme={onToggleTheme}
          isSidebarCollapsed={isSidebarCollapsed}
        />

        <div className='px-4 py-4 md:px-6 xl:px-10 animate-fade-in-up'>
          <Outlet />
        </div>
      </div>
    </div>
  ) : (
    <Navigate to='/log-in' state={{ from: location }} replace />
  );
}

function AdminRoute() {
  const { user } = useSelector((state) => state.auth);
  return user?.isAdmin ? <Outlet /> : <Navigate to='/dashboard' replace />;
}

const MobileSidebar = () => {
  const { isSidebarOpen } = useSelector((state) => state.auth);
  const mobileMenuRef = useRef(null);
  const dispatch = useDispatch();

  const closeSidebar = () => {
    dispatch(setOpenSidebar(false));
  };

  return (
    <>
      <Transition
        show={isSidebarOpen}
        as={Fragment}
        enter='transition-opacity duration-300'
        enterFrom='opacity-0'
        enterTo='opacity-100'
        leave='transition-opacity duration-200'
        leaveFrom='opacity-100'
        leaveTo='opacity-0'
      >
        {(ref) => (
          <div
            ref={(node) => (mobileMenuRef.current = node)}
            className={`md:hidden fixed inset-0 z-30 w-full h-full bg-black/50 backdrop-blur-sm transition-all duration-300 transform
             ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
            onClick={() => closeSidebar()}
          >
            <div
              className='bg-[#e2e8f0] dark:bg-[#0b1220] border-r border-[#cbd5e1] dark:border-[#334155] w-[85%] max-w-xs h-full shadow-2xl'
              onClick={(e) => e.stopPropagation()}
            >
              <div className='w-full flex justify-end px-5 pt-5'>
                <button
                  onClick={() => closeSidebar()}
                  className='flex justify-end items-end text-gray-700 dark:text-gray-200'
                >
                  <IoMdClose size={25} />
                </button>
              </div>

              <div className='-mt-10'>
                <Sidebar collapsed={false} />
              </div>
            </div>
          </div>
        )}
      </Transition>
    </>
  );
};

const App = () => {
  const location = useLocation();
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) return savedTheme;

    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "dark" ? "light" : "dark"));
  };

  return (
    <main className='min-h-screen transition-colors duration-300 bg-[#f8fafc] dark:bg-[#0f172a]'>
      {location.pathname === "/log-in" && (
        <button
          type='button'
          aria-label='Toggle theme'
          onClick={toggleTheme}
          className='fixed top-4 right-4 z-40 relative w-14 h-8 rounded-full border border-[#334155] bg-[#0f172a]/90 backdrop-blur-xl transition-all duration-300'
        >
          <span
            className={`absolute top-0.5 h-6 w-6 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] transition-all duration-300 flex items-center justify-center text-white ${
              theme === "dark" ? "left-7" : "left-1"
            }`}
          >
            {theme === "dark" ? <FiMoon size={12} /> : <FiSun size={12} />}
          </span>
        </button>
      )}

      <div className='w-full min-h-screen'>
        <Routes>
          <Route element={<Layout theme={theme} onToggleTheme={toggleTheme} />}>
            <Route index element={<Navigate to='/dashboard' />} />
            <Route path='/dashboard' element={<Dashboard />} />
            <Route path='/calendar' element={<Calendar />} />
            <Route path='/tasks' element={<Tasks />} />
            <Route path='/completed/:status?' element={<Tasks />} />
            <Route path='/in-progress/:status?' element={<Tasks />} />
            <Route path='/todo/:status?' element={<Tasks />} />
            <Route path='/task/:id' element={<TaskDetail />} />
            <Route element={<AdminRoute />}>
              <Route path='/admin' element={<Admin />} />
              <Route path='/trashed' element={<Trash />} />
              <Route path='/team' element={<Users />} />
              <Route path='/status' element={<StatusPage />} />
            </Route>
          </Route>

          <Route path='/log-in' element={<Login />} />
          <Route path='/reset-password/:token' element={<ResetPassword />} />
        </Routes>
      </div>

      <Toaster richColors position='top-center' />
    </main>
  );
};

export default App;
