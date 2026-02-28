import clsx from "clsx";
import moment from "moment";
import React, { useEffect, useMemo, useState } from "react";
import CountUp from "react-countup";
import { motion } from "framer-motion";
import { FaNewspaper } from "react-icons/fa";
import { FaArrowsToDot } from "react-icons/fa6";
import { LuClipboardEdit } from "react-icons/lu";
import {
  MdCalendarToday,
  MdAdminPanelSettings,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdKeyboardDoubleArrowUp,
} from "react-icons/md";
import {
  CartesianGrid,
  Line,
  LineChart,
  Bar,
  BarChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from "recharts";
import { EmptyState, Skeleton, UserInfo } from "../components";
import {
  useGetAllTaskQuery,
  useGetDasboardStatsQuery,
} from "../redux/slices/api/taskApiSlice";
import { BGS, PRIOTITYSTYELS, TASK_TYPE, getInitials } from "../utils";
import { useSelector } from "react-redux";

const Card = ({ label, count, bg, icon, index }) => {
  const numericValue = Number(String(count).replace("%", ""));
  const hasPercent = String(count).includes("%");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.06 }}
      className='w-full h-32 surface-card p-5 flex items-center justify-between card-hover-lift metric-pop'
    >
      <div className='h-full flex flex-1 flex-col justify-between'>
        <p className='text-base text-slate-300'>{label}</p>
        <span className='text-2xl font-semibold text-slate-100'>
          {Number.isFinite(numericValue) ? (
            <CountUp end={numericValue} duration={1.1} suffix={hasPercent ? "%" : ""} />
          ) : (
            count
          )}
        </span>
        <span className='text-sm text-slate-400'>Live task data</span>
      </div>
      <div
        className={clsx(
          "w-10 h-10 rounded-full flex items-center justify-center text-white",
          bg
        )}
      >
        {icon}
      </div>
    </motion.div>
  );
};

const Dashboard = () => {
  const { data, isLoading } = useGetDasboardStatsQuery();
  const { user } = useSelector((state) => state.auth);
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const { data: analyticsData, isLoading: isAnalyticsLoading } = useGetAllTaskQuery({
    strQuery: statusFilter === "all" ? "" : statusFilter,
    isTrashed: "",
    search: "",
    category: categoryFilter,
    includeArchived: "",
    priority: priorityFilter === "all" ? "" : priorityFilter,
    dateFrom,
    dateTo,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, []);

  const totals = data?.tasks || [];
  const analyticsTasks = analyticsData?.tasks || [];
  const categoryOptions = useMemo(() => {
    const source = analyticsTasks.length ? analyticsTasks : data?.last10Task || [];
    return [...new Set(source.map((task) => task?.category).filter(Boolean))];
  }, [analyticsTasks, data?.last10Task]);

  const pieData = useMemo(() => {
    const counts = { low: 0, medium: 0, high: 0 };
    analyticsTasks.forEach((task) => {
      if (task.priority === "high") counts.high += 1;
      else if (task.priority === "low") counts.low += 1;
      else counts.medium += 1;
    });
    return [
      { name: "Low", value: counts.low, color: "#34d399" },
      { name: "Medium", value: counts.medium, color: "#f59e0b" },
      { name: "High", value: counts.high, color: "#ef4444" },
    ];
  }, [analyticsTasks]);

  const barData = useMemo(() => {
    const months = {};
    analyticsTasks.forEach((task) => {
      const monthKey = moment(task.date).format("MMM YYYY");
      months[monthKey] = (months[monthKey] || 0) + 1;
    });
    return Object.entries(months).map(([month, total]) => ({ month, total }));
  }, [analyticsTasks]);

  const lineData = useMemo(() => {
    const weeks = {};
    analyticsTasks
      .filter((task) => task.stage === "completed")
      .forEach((task) => {
        const weekKey = `${moment(task.date).isoWeekYear()}-W${moment(task.date).isoWeek()}`;
        weeks[weekKey] = (weeks[weekKey] || 0) + 1;
      });

    return Object.entries(weeks).map(([week, completed]) => ({
      week,
      completed,
    }));
  }, [analyticsTasks]);

  const heatmapDays = useMemo(() => {
    const counts = {};
    analyticsTasks.forEach((task) => {
      const key = moment(task.date).format("YYYY-MM-DD");
      counts[key] = (counts[key] || 0) + 1;
    });

    return Array.from({ length: 84 }).map((_, idx) => {
      const date = moment().subtract(83 - idx, "days");
      const key = date.format("YYYY-MM-DD");
      return { key, dateLabel: date.format("MMM D"), count: counts[key] || 0 };
    });
  }, [analyticsTasks]);

  const weeklySummary = useMemo(() => {
    const weekStart = moment().startOf("week");
    const weekEnd = moment().endOf("week");
    const currentWeekTasks = analyticsTasks.filter((task) =>
      moment(task.date).isBetween(weekStart, weekEnd, null, "[]")
    );
    const completed = currentWeekTasks.filter((task) => task.stage === "completed").length;
    const inProgress = currentWeekTasks.filter((task) => task.stage === "in progress").length;
    const todo = currentWeekTasks.filter((task) => task.stage === "todo").length;
    const completionRate = currentWeekTasks.length
      ? Math.round((completed / currentWeekTasks.length) * 100)
      : 0;

    return { total: currentWeekTasks.length, completed, inProgress, todo, completionRate };
  }, [analyticsTasks]);

  const dueTodayCount = useMemo(() => {
    const today = moment().format("YYYY-MM-DD");
    return analyticsTasks.filter((task) => moment(task.date).format("YYYY-MM-DD") === today)
      .length;
  }, [analyticsTasks]);

  const monthlyProductivityRate = useMemo(() => {
    const monthStart = moment().startOf("month");
    const monthEnd = moment().endOf("month");
    const monthlyTasks = analyticsTasks.filter((task) =>
      moment(task.date).isBetween(monthStart, monthEnd, null, "[]")
    );
    if (!monthlyTasks.length) return 0;

    const monthlyCompleted = monthlyTasks.filter((task) => task.stage === "completed").length;
    return Math.round((monthlyCompleted / monthlyTasks.length) * 100);
  }, [analyticsTasks]);

  if (isLoading)
    return (
      <div className='py-4 animate-fade-in-up'>
        <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5'>
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className='surface-card p-5 h-32'>
              <Skeleton className='h-4 w-24 mb-4' />
              <Skeleton className='h-8 w-16 mb-4' />
              <Skeleton className='h-3 w-28' />
            </div>
          ))}
        </div>
        <div className='surface-card my-10 p-5'>
          <Skeleton className='h-5 w-48 mb-6' />
          <Skeleton className='h-80 w-full' />
        </div>
      </div>
    );

  const stats = [
    {
      _id: "1",
      label: "TOTAL TASKS",
      total: data?.totalTasks || 0,
      icon: <FaNewspaper />,
      bg: "bg-[#1d4ed8]",
    },
    {
      _id: "2",
      label: "COMPLETED TASKS",
      total: totals["completed"] || 0,
      icon: <MdAdminPanelSettings />,
      bg: "bg-[#0f766e]",
    },
    {
      _id: "3",
      label: "TASKS IN PROGRESS",
      total: totals["in progress"] || 0,
      icon: <LuClipboardEdit />,
      bg: "bg-[#f59e0b]",
    },
    {
      _id: "4",
      label: "TO DO TASKS",
      total: totals["todo"] || 0,
      icon: <FaArrowsToDot />,
      bg: "bg-[#be185d]" || 0,
    },
    {
      _id: "5",
      label: "TASKS DUE TODAY",
      total: dueTodayCount,
      icon: <MdCalendarToday />,
      bg: "bg-[#f59e0b]",
    },
    {
      _id: "6",
      label: "MONTHLY PRODUCTIVITY RATE",
      total: `${monthlyProductivityRate}%`,
      icon: <MdAdminPanelSettings />,
      bg: "bg-[#0f766e]",
    },
  ];

  return (
    <div className='h-full py-4'>
      <>
        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'>
          {stats?.map(({ icon, bg, label, total }, index) => (
            <Card
              key={index}
              index={index}
              icon={icon}
              bg={bg}
              label={label}
              count={total}
            />
          ))}
        </div>

        <div className='w-full surface-card glass-panel my-10 md:my-12 p-4 md:p-5 animate-fade-in-up'>
          <h4 className='text-xl text-slate-100 font-bold mb-4'>
            Analytics
          </h4>
          <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3 mb-5'>
            <input
              type='date'
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className='rounded-md border border-[#334155] px-3 py-2 bg-[#0f172a] text-slate-200'
            />
            <input
              type='date'
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className='rounded-md border border-[#334155] px-3 py-2 bg-[#0f172a] text-slate-200'
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className='rounded-md border border-[#334155] px-3 py-2 bg-[#0f172a] text-slate-200'
            >
              <option value=''>All Categories</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className='rounded-md border border-[#334155] px-3 py-2 bg-[#0f172a] text-slate-200'
            >
              <option value='all'>All Priorities</option>
              <option value='low'>Low</option>
              <option value='medium'>Medium</option>
              <option value='high'>High</option>
              <option value='normal'>Normal</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className='rounded-md border border-[#334155] px-3 py-2 bg-[#0f172a] text-slate-200'
            >
              <option value='all'>All Status</option>
              <option value='todo'>To Do</option>
              <option value='in progress'>In Progress</option>
              <option value='completed'>Completed</option>
            </select>
          </div>

          {isAnalyticsLoading ? (
            <Skeleton className='h-80 w-full' />
          ) : !analyticsTasks.length ? (
            <EmptyState
              title='No analytics data'
              message='Adjust filters or create/import tasks to view analytics.'
            />
          ) : (
            <>
              <div className='grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4'>
                <div className='surface-soft p-4'>
                  <p className='font-semibold text-slate-100 mb-2'>
                    Priority Split (Low / Medium / High)
                  </p>
                  <div className='overflow-x-auto'>
                    <div className='min-w-[460px] h-[280px]'>
                      <ResponsiveContainer width='100%' height='100%'>
                        <PieChart>
                          <Pie
                            data={pieData}
                            dataKey='value'
                            nameKey='name'
                            cx='50%'
                            cy='50%'
                            outerRadius={90}
                            label
                            isAnimationActive
                            animationBegin={0}
                            animationDuration={900}
                            animationEasing='ease-out'
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`pie-cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
                <div className='surface-soft p-4'>
                  <p className='font-semibold text-slate-100 mb-2'>Tasks Per Month</p>
                  <div className='overflow-x-auto'>
                    <div className='min-w-[520px] h-[280px]'>
                      <ResponsiveContainer width='100%' height='100%'>
                        <BarChart data={barData}>
                          <CartesianGrid strokeDasharray='3 3' />
                          <XAxis dataKey='month' />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Bar
                            dataKey='total'
                            fill='#06B6D4'
                            radius={[8, 8, 0, 0]}
                            isAnimationActive
                            animationBegin={80}
                            animationDuration={900}
                            animationEasing='ease-out'
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
              <div className='grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4'>
                <div className='surface-soft p-4'>
                  <p className='font-semibold text-slate-100 mb-2'>
                    Productivity Trend (Completed Tasks)
                  </p>
                  <div className='overflow-x-auto'>
                    <div className='min-w-[520px] h-[260px]'>
                      <ResponsiveContainer width='100%' height='100%'>
                        <LineChart data={lineData}>
                          <CartesianGrid strokeDasharray='3 3' />
                          <XAxis dataKey='week' />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Line
                            type='monotone'
                            dataKey='completed'
                            stroke='#7C3AED'
                            strokeWidth={3}
                            dot={{ r: 4 }}
                            isAnimationActive
                            animationBegin={120}
                            animationDuration={1000}
                            animationEasing='ease-in-out'
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
                <div className='surface-soft p-4'>
                  <p className='font-semibold text-slate-100 mb-3'>
                    Weekly Performance Summary
                  </p>
                  <div className='grid grid-cols-2 gap-3'>
                    <SummaryCard label='Total' value={weeklySummary.total} />
                    <SummaryCard label='Completed' value={weeklySummary.completed} />
                    <SummaryCard label='In Progress' value={weeklySummary.inProgress} />
                    <SummaryCard label='To Do' value={weeklySummary.todo} />
                  </div>
                  <p className='mt-3 text-sm text-slate-300'>
                    Completion Rate: <span className='font-semibold'>{weeklySummary.completionRate}%</span>
                  </p>
                  <div className='mt-4 flex justify-center'>
                    <AnimatedProgressRing
                      percentage={weeklySummary.completionRate}
                      label='Weekly Completion'
                    />
                  </div>
                </div>
              </div>
              <div className='surface-soft p-4'>
                <p className='font-semibold text-slate-100 mb-3'>
                  Productivity Heatmap (Last 12 Weeks)
                </p>
                <div className='grid grid-cols-12 gap-1'>
                  {heatmapDays.map((day) => (
                    <div
                      key={day.key}
                      title={`${day.dateLabel}: ${day.count} tasks`}
                      className='w-full h-4 rounded-sm'
                      style={{
                        backgroundColor:
                          day.count === 0
                            ? "#d1fae5"
                            : day.count < 2
                            ? "#86efac"
                            : day.count < 4
                            ? "#34d399"
                            : "#059669",
                      }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
        <div className='w-full flex flex-col md:flex-row gap-4 2xl:gap-10 py-8'>
          {/* RECENT AUTHORS */}
          {data && <TaskTable tasks={data?.last10Task} />}
          {/* RECENT USERS */}
          {data && user?.isAdmin && <UserTable users={data?.users} />}
        </div>
      </>
    </div>
  );
};

const SummaryCard = ({ label, value }) => {
  return (
    <div className='rounded-md border border-[#334155] bg-[#0f172a] px-3 py-2'>
      <p className='text-xs text-slate-400'>{label}</p>
      <p className='text-xl font-semibold text-slate-100'>{value}</p>
    </div>
  );
};

const AnimatedProgressRing = ({ percentage, label }) => {
  const normalized = Math.max(0, Math.min(100, percentage || 0));
  const radius = 42;
  const stroke = 8;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset =
    circumference - (normalized / 100) * circumference;

  return (
    <div className='flex flex-col items-center'>
      <svg height={radius * 2} width={radius * 2} className='-rotate-90'>
        <circle
          stroke='#334155'
          fill='transparent'
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke='#7c3aed'
          fill='transparent'
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          style={{
            strokeDashoffset,
            transition: "stroke-dashoffset 900ms ease-in-out",
          }}
          strokeLinecap='round'
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <p className='-mt-10 text-lg font-semibold text-slate-100'>{normalized}%</p>
      <p className='text-xs text-slate-400 mt-3'>{label}</p>
    </div>
  );
};

const UserTable = ({ users }) => {
  const TableHeader = () => (
    <thead className='border-b border-gray-300 dark:border-gray-600'>
      <tr className='text-black dark:text-white  text-left'>
        <th className='py-2'>Full Name</th>
        <th className='py-2'>Status</th>
        <th className='py-2'>Created At</th>
      </tr>
    </thead>
  );

  const TableRow = ({ user }) => (
    <tr className='border-b border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-400/10'>
      <td className='py-2'>
        <div className='flex items-center gap-3'>
          <div className='w-9 h-9 rounded-full text-white flex items-center justify-center text-sm bg-violet-700'>
            <span className='text-center'>{getInitials(user?.name)}</span>
          </div>
          <div>
            <p> {user.name}</p>
            <span className='text-xs text-black'>{user?.role}</span>
          </div>
        </div>
      </td>

      <td>
        <p
          className={clsx(
            "w-fit px-3 py-1 rounded-full text-sm",
            user?.isActive ? "bg-blue-200" : "bg-yellow-100"
          )}
        >
          {user?.isActive ? "Active" : "Disabled"}
        </p>
      </td>
      <td className='py-2 text-sm'>{moment(user?.createdAt).fromNow()}</td>
    </tr>
  );

  return (
    <div className='w-full md:w-1/3 surface-card h-fit px-2 md:px-6 py-4 animate-fade-in-up card-hover-lift'>
      {users?.length ? (
        <table className='w-full mb-5'>
          <TableHeader />
          <tbody>
            {users?.map((user, index) => (
              <TableRow key={index + user?._id} user={user} />
            ))}
          </tbody>
        </table>
      ) : (
        <EmptyState
          title='No users to show'
          message='Users will appear here when team members are available.'
        />
      )}
    </div>
  );
};

const TaskTable = ({ tasks }) => {
  const { user } = useSelector((state) => state.auth);

  const ICONS = {
    high: <MdKeyboardDoubleArrowUp />,
    medium: <MdKeyboardArrowUp />,
    low: <MdKeyboardArrowDown />,
  };

  const TableHeader = () => (
    <thead className='border-b border-gray-300 dark:border-gray-600'>
      <tr className='text-black dark:text-white  text-left'>
        <th className='py-2'>Task Title</th>
        <th className='py-2'>Priority</th>
        <th className='py-2'>Team</th>
        <th className='py-2 hidden md:block'>Created At</th>
      </tr>
    </thead>
  );

  const TableRow = ({ task }) => (
    <tr className='border-b border-gray-200 text-gray-600 hover:bg-gray-300/10'>
      <td className='py-2'>
        <div className='flex items-center gap-2'>
          <div
            className={clsx("w-4 h-4 rounded-full", TASK_TYPE[task.stage])}
          />
          <p className='text-base text-black dark:text-gray-400'>
            {task?.title}
          </p>
        </div>
      </td>
      <td className='py-2'>
        <div className={"flex gap-1 items-center"}>
          <span className={clsx("text-lg", PRIOTITYSTYELS[task?.priority])}>
            {ICONS[task?.priority]}
          </span>
          <span className='capitalize'>{task?.priority}</span>
        </div>
      </td>

      <td className='py-2'>
        <div className='flex'>
          {task?.team.map((m, index) => (
            <div
              key={index}
              className={clsx(
                "w-7 h-7 rounded-full text-white flex items-center justify-center text-sm -mr-1",
                BGS[index % BGS?.length]
              )}
            >
              <UserInfo user={m} />
            </div>
          ))}
        </div>
      </td>

      <td className='py-2 hidden md:block'>
        <span className='text-base text-gray-600'>
          {moment(task?.date).fromNow()}
        </span>
      </td>
    </tr>
  );

  return (
    <>
      <div
        className={clsx(
          "w-full surface-card px-2 md:px-4 pt-4 pb-4 animate-fade-in-up card-hover-lift",
          user?.isAdmin ? "md:w-2/3" : ""
        )}
      >
        {tasks?.length ? (
          <table className='w-full '>
            <TableHeader />
            <tbody className=''>
              {tasks.map((task, id) => (
                <TableRow key={task?._id + id} task={task} />
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState
            title='No recent tasks'
            message='Your latest tasks will appear in this panel.'
          />
        )}
      </div>
    </>
  );
};

export default Dashboard;
