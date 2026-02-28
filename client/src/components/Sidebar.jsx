import clsx from "clsx";
import React from "react";
import { FaCalendarAlt, FaTasks, FaTrashAlt, FaUsers } from "react-icons/fa";
import {
  MdAdminPanelSettings,
  MdDashboard,
  MdOutlineAddTask,
  MdOutlinePendingActions,
  MdSettings,
  MdTaskAlt,
} from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { setOpenSidebar } from "../redux/slices/authSlice";
import { IoCheckmarkDoneOutline } from "react-icons/io5";

const linkData = [
  {
    label: "Admin",
    link: "admin",
    icon: <MdAdminPanelSettings />,
  },
  {
    label: "Dashboard",
    link: "dashboard",
    icon: <MdDashboard />,
  },
  {
    label: "Tasks",
    link: "tasks",
    icon: <FaTasks />,
  },
  {
    label: "Calendar",
    link: "calendar",
    icon: <FaCalendarAlt />,
  },
  {
    label: "Completed",
    link: "completed/completed",
    icon: <MdTaskAlt />,
  },
  {
    label: "In Progress",
    link: "in-progress/in progress",
    icon: <MdOutlinePendingActions />,
  },
  {
    label: "To Do",
    link: "todo/todo",
    icon: <MdOutlinePendingActions />,
  },
  {
    label: "Team",
    link: "team",
    icon: <FaUsers />,
  },
  {
    label: "Status",
    link: "status",
    icon: <IoCheckmarkDoneOutline />,
  },
  {
    label: "Trash",
    link: "trashed",
    icon: <FaTrashAlt />,
  },
];

const Sidebar = ({ collapsed = false }) => {
  const { user } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const location = useLocation();
  const path = location.pathname.split("/")[1];
  const sidebarLinks = user?.isAdmin
    ? linkData
    : linkData.filter((item) =>
        [
          "dashboard",
          "tasks",
          "calendar",
          "completed/completed",
          "in-progress/in progress",
          "todo/todo",
        ].includes(item.link)
      );

  const closeSidebar = () => {
    dispatch(setOpenSidebar(false));
  };

  const NavLink = ({ el }) => {
    return (
      <Link
        onClick={closeSidebar}
        to={el.link}
        className={clsx(
          "sidebar-link w-full lg:w-[90%] flex gap-2 px-3 py-2 rounded-full items-center text-slate-700 dark:text-slate-200 text-base",
          collapsed ? "justify-center" : "",
          path === el.link.split("/")[0] ? "sidebar-link-active" : ""
        )}
      >
        <span className='sidebar-icon'>{el.icon}</span>
        <span
          className={clsx(
            "transition-all duration-300 whitespace-nowrap",
            collapsed ? "w-0 opacity-0 overflow-hidden" : "w-auto opacity-100"
          )}
        >
          {el.label}
        </span>
      </Link>
    );
  };

  return (
    <div className='w-full h-full flex flex-col gap-6 p-5'>
      <h1 className={clsx("flex gap-1 items-center", collapsed ? "justify-center" : "")}>
        <p className='bg-blue-600 p-2 rounded-full'>
          <MdOutlineAddTask className='text-white text-2xl font-black' />
        </p>
        <span
          className={clsx(
            "text-2xl font-bold text-slate-800 dark:text-slate-100 transition-all duration-300 whitespace-nowrap",
            collapsed ? "w-0 opacity-0 overflow-hidden" : "w-auto opacity-100"
          )}
        >
          TaskMe
        </span>
      </h1>

      <div className='flex-1 flex flex-col gap-y-5 py-8'>
        {sidebarLinks.map((link) => (
          <NavLink el={link} key={link.label} />
        ))}
      </div>

      <div className=''>
        <button
          className={clsx(
            "w-full flex gap-2 p-2 items-center text-lg text-slate-300 transition-all duration-200",
            "dark:text-slate-300 text-slate-600",
            collapsed ? "justify-center" : ""
          )}
        >
          <MdSettings />
          <span
            className={clsx(
              "transition-all duration-300 whitespace-nowrap",
              collapsed ? "w-0 opacity-0 overflow-hidden" : "w-auto opacity-100"
            )}
          >
            Settings
          </span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
