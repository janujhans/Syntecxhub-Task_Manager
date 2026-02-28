import { useMemo, useState } from "react";
import { toast } from "sonner";
import { EmptyState, Loading, Title } from "../components";
import {
  useChangeTaskDateMutation,
  useGetAllTaskQuery,
} from "../redux/slices/api/taskApiSlice";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const PRIORITY_STYLES = {
  high: "bg-rose-100 text-rose-800 border-l-4 border-rose-500",
  medium: "bg-amber-100 text-amber-800 border-l-4 border-amber-500",
  normal: "bg-sky-100 text-sky-800 border-l-4 border-sky-500",
  low: "bg-emerald-100 text-emerald-800 border-l-4 border-emerald-500",
};

const STAGE_DOT = {
  completed: "bg-emerald-600",
  "in progress": "bg-amber-500",
  todo: "bg-slate-500",
};

const toDateKey = (dateInput) => {
  const date = new Date(dateInput);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const startOfWeek = (dateInput) => {
  const date = new Date(dateInput);
  const day = date.getDay();
  date.setDate(date.getDate() - day);
  date.setHours(0, 0, 0, 0);
  return date;
};

const buildMonthCells = (anchorDate) => {
  const monthStart = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1);
  const gridStart = startOfWeek(monthStart);
  return Array.from({ length: 42 }).map((_, index) => {
    const cellDate = new Date(gridStart);
    cellDate.setDate(gridStart.getDate() + index);
    return cellDate;
  });
};

const buildWeekCells = (anchorDate) => {
  const weekStart = startOfWeek(anchorDate);
  return Array.from({ length: 7 }).map((_, index) => {
    const cellDate = new Date(weekStart);
    cellDate.setDate(weekStart.getDate() + index);
    return cellDate;
  });
};

const Calendar = () => {
  const [viewMode, setViewMode] = useState("month");
  const [anchorDate, setAnchorDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dragTask, setDragTask] = useState(null);

  const { data, isLoading, refetch } = useGetAllTaskQuery({
    strQuery: "",
    isTrashed: "",
    search: "",
  });
  const [changeTaskDate] = useChangeTaskDateMutation();

  const tasks = data?.tasks || [];

  const tasksByDay = useMemo(() => {
    const map = {};
    tasks.forEach((task) => {
      const key = toDateKey(task.date);
      if (!map[key]) map[key] = [];
      map[key].push(task);
    });
    return map;
  }, [tasks]);

  const calendarCells =
    viewMode === "month" ? buildMonthCells(anchorDate) : buildWeekCells(anchorDate);

  const selectedTasks = tasksByDay[toDateKey(selectedDate)] || [];

  const movePeriod = (direction) => {
    const nextDate = new Date(anchorDate);
    if (viewMode === "month") {
      nextDate.setMonth(nextDate.getMonth() + direction);
    } else {
      nextDate.setDate(nextDate.getDate() + direction * 7);
    }
    setAnchorDate(nextDate);
  };

  const handleDropTaskOnDate = async (dropDate) => {
    if (!dragTask?._id) return;
    try {
      await changeTaskDate({
        id: dragTask._id,
        date: dropDate.toISOString(),
      }).unwrap();

      toast.success("Task moved successfully.");
      setDragTask(null);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  if (isLoading) {
    return (
      <div className='py-10'>
        <Loading />
      </div>
    );
  }

  return (
    <div className='w-full animate-fade-in-up'>
      <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4'>
        <Title title='Calendar' />
        <div className='flex flex-wrap gap-2'>
          <button
            onClick={() => movePeriod(-1)}
            className='px-3 py-2 rounded-md bg-white border border-emerald-200 text-[#065f46]'
          >
            Previous
          </button>
          <button
            onClick={() => setAnchorDate(new Date())}
            className='px-3 py-2 rounded-md bg-white border border-emerald-200 text-[#065f46]'
          >
            Today
          </button>
          <button
            onClick={() => movePeriod(1)}
            className='px-3 py-2 rounded-md bg-white border border-emerald-200 text-[#065f46]'
          >
            Next
          </button>
          <div className='ml-2 flex rounded-md overflow-hidden border border-emerald-200'>
            <button
              className={`px-3 py-2 ${viewMode === "month" ? "bg-emerald-600 text-white" : "bg-white text-[#065f46]"}`}
              onClick={() => setViewMode("month")}
            >
              Month
            </button>
            <button
              className={`px-3 py-2 ${viewMode === "week" ? "bg-emerald-600 text-white" : "bg-white text-[#065f46]"}`}
              onClick={() => setViewMode("week")}
            >
              Week
            </button>
          </div>
        </div>
      </div>

      <div className='grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-4'>
        <div className='surface-card p-4 overflow-x-auto'>
          <div className={`grid ${viewMode === "month" ? "grid-cols-7 min-w-[860px]" : "grid-cols-7 min-w-[860px]"} gap-2`}>
            {DAY_LABELS.map((day) => (
              <div key={day} className='text-center font-semibold text-[#065f46] py-2'>
                {day}
              </div>
            ))}

            {calendarCells.map((date) => {
              const key = toDateKey(date);
              const dayTasks = tasksByDay[key] || [];
              const isCurrentMonth = date.getMonth() === anchorDate.getMonth();
              const isSelected = key === toDateKey(selectedDate);

              return (
                <div
                  key={key}
                  onClick={() => setSelectedDate(date)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropTaskOnDate(date)}
                  className={`min-h-[120px] rounded-lg border p-2 cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20"
                      : "border-emerald-100 bg-white hover:border-emerald-300"
                  } ${!isCurrentMonth && viewMode === "month" ? "opacity-50" : ""}`}
                >
                  <div className='text-xs font-semibold text-[#065f46] mb-2'>
                    {date.getDate()}
                  </div>
                  <div className='space-y-1'>
                    {dayTasks.slice(0, 3).map((task) => (
                      <div
                        key={task._id}
                        draggable
                        onDragStart={() => setDragTask(task)}
                        className={`text-xs px-2 py-1 rounded line-clamp-1 flex items-center gap-1 ${
                          PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.normal
                        }`}
                        title='Drag to another date'
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            STAGE_DOT[task.stage] || STAGE_DOT.todo
                          }`}
                        />
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <div className='text-[11px] text-emerald-700'>
                        +{dayTasks.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className='surface-card p-4'>
          <h3 className='text-lg font-semibold text-[#064e3b]'>
            {selectedDate.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </h3>
          <p className='text-sm text-emerald-700/70 mb-4'>
            Click any date to view tasks.
          </p>

          {selectedTasks.length ? (
            <div className='space-y-2'>
              {selectedTasks.map((task) => (
                <div key={task._id} className='rounded-md border border-emerald-200 p-3 bg-white'>
                  <p className='font-medium text-[#064e3b] line-clamp-1'>{task.title}</p>
                  <p className='text-xs text-emerald-800/70 capitalize'>
                    {task.stage} | {task.priority} priority
                  </p>
                  <div className='mt-1 flex gap-2'>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded ${
                        PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.normal
                      }`}
                    >
                      {task.priority}
                    </span>
                    <span className='text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700'>
                      {task.stage}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title='No tasks on this date'
              message='Drag a task from another day or create a new task.'
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Calendar;
