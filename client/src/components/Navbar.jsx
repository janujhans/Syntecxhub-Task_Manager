import React, { useEffect, useState } from "react";
import { MdOutlineSearch } from "react-icons/md";
import { useDispatch } from "react-redux";
import { setOpenSidebar, setSidebarCollapsed } from "../redux/slices/authSlice";
import NotificationPanel from "./NotificationPanel";
import UserAvatar from "./UserAvatar";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { updateURL } from "../utils";
import { IoMenu } from "react-icons/io5";
import { FiMoon, FiSun } from "react-icons/fi";
import {
  MdOutlineKeyboardDoubleArrowLeft,
  MdOutlineKeyboardDoubleArrowRight,
} from "react-icons/md";

const Navbar = ({ theme, onToggleTheme, isSidebarCollapsed }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  useEffect(() => {
    updateURL({ searchTerm, navigate, location });
  }, [searchTerm]);

  const handleSubmit = (e) => {
    e.preventDefault();
    window.location.reload();
  };

  return (
    <div className='flex justify-between items-center bg-[#ffffff]/70 dark:bg-[#1e293b]/80 backdrop-blur-xl border-b border-[#cbd5e1] dark:border-[#334155] px-3 md:px-5 py-3 2xl:py-4 sticky z-20 top-0'>
      <div className='flex gap-3 md:gap-4 items-center min-w-0'>
        <button
          onClick={() => dispatch(setOpenSidebar(true))}
          className='text-2xl text-slate-700 dark:text-slate-300 block md:hidden'
        >
          <IoMenu />
        </button>
        <button
          onClick={() => dispatch(setSidebarCollapsed(!isSidebarCollapsed))}
          className='hidden md:flex w-9 h-9 items-center justify-center rounded-full bg-white dark:bg-[#0f172a] text-slate-700 dark:text-slate-300 border border-[#cbd5e1] dark:border-[#334155] transition-all duration-200 hover:scale-105'
          aria-label='Toggle sidebar'
        >
          {isSidebarCollapsed ? (
            <MdOutlineKeyboardDoubleArrowRight className='text-xl' />
          ) : (
            <MdOutlineKeyboardDoubleArrowLeft className='text-xl' />
          )}
        </button>

        {location?.pathname !== "/dashboard" && (
          <form
            onSubmit={handleSubmit}
            className='w-[12rem] sm:w-64 2xl:w-[420px] flex items-center py-2 px-3 gap-2 rounded-full bg-white dark:bg-[#0f172a] border border-[#cbd5e1] dark:border-[#334155] transition-all duration-200 focus-within:ring-2 ring-blue-400/60'
          >
            <MdOutlineSearch className='text-slate-500 dark:text-slate-400 text-xl' />

            <input
              onChange={(e) => setSearchTerm(e.target.value)}
              value={searchTerm}
              type='text'
              placeholder='Search...'
              className='flex-1 outline-none bg-transparent placeholder:text-slate-500 text-slate-800 dark:text-slate-100'
            />
          </form>
        )}
      </div>

      <div className='flex gap-2 items-center'>
        <button
          type='button'
          aria-label='Toggle theme'
          onClick={onToggleTheme}
          className='relative w-14 h-8 rounded-full border border-[#cbd5e1] dark:border-[#334155] bg-white dark:bg-[#0f172a] transition-all duration-300'
        >
          <span
            className={`absolute top-0.5 h-6 w-6 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] transition-all duration-300 flex items-center justify-center text-white ${
              theme === "dark" ? "left-7" : "left-1"
            }`}
          >
            {theme === "dark" ? <FiMoon size={12} /> : <FiSun size={12} />}
          </span>
        </button>

        <NotificationPanel />
        <UserAvatar />
      </div>
    </div>
  );
};

export default Navbar;
