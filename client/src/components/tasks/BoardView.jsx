import TaskCard from "./TaskCard";
import EmptyState from "../EmptyState";
import { useMemo, useState } from "react";
import { useChangeTaskStageMutation } from "../../redux/slices/api/taskApiSlice";
import { toast } from "sonner";

const COLUMNS = [
  { key: "todo", label: "To Do" },
  { key: "in progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

const BoardView = ({ tasks }) => {
  const [dragTask, setDragTask] = useState(null);
  const [changeTaskStage] = useChangeTaskStageMutation();

  if (!tasks?.length) {
    return (
      <div className='py-4'>
        <EmptyState
          title='No tasks found'
          message='There are no tasks in this view right now. Create a task or import demo data.'
        />
      </div>
    );
  }

  const grouped = useMemo(() => {
    const data = {
      todo: [],
      "in progress": [],
      completed: [],
    };

    tasks.forEach((task) => {
      if (data[task.stage]) data[task.stage].push(task);
    });

    return data;
  }, [tasks]);

  const onDropColumn = async (stage) => {
    if (!dragTask?._id || dragTask.stage === stage) return;

    try {
      await changeTaskStage({
        id: dragTask._id,
        stage,
      }).unwrap();
      toast.success("Task status updated.");
      setDragTask(null);
      window.location.reload();
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  return (
    <div className='w-full py-4 grid grid-cols-1 md:grid-cols-3 gap-4 2xl:gap-8'>
      {COLUMNS.map((column) => (
        <div
          key={column.key}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => onDropColumn(column.key)}
          className='surface-card p-3 md:p-4 min-h-[220px]'
        >
          <div className='flex items-center justify-between mb-3'>
            <h4 className='font-semibold text-[#065f46]'>{column.label}</h4>
            <span className='text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-800'>
              {grouped[column.key]?.length || 0}
            </span>
          </div>
          <div className='space-y-3'>
            {grouped[column.key]?.map((task) => (
              <TaskCard
                task={task}
                key={task._id}
                draggable
                onDragStart={(item) => setDragTask(item)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default BoardView;
