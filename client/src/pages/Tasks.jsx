import React, { useEffect, useState } from "react";
import { FaList } from "react-icons/fa";
import { IoMdAdd } from "react-icons/io";
import { MdGridView, MdOutlineFileDownload } from "react-icons/md";
import { useParams, useSearchParams } from "react-router-dom";
import { Button, Skeleton, Table, Tabs, Title } from "../components";
import { AddTask, BoardView, TaskTitle } from "../components/tasks";
import {
  useGetAllTaskQuery,
  useImportDemoTasksMutation,
} from "../redux/slices/api/taskApiSlice";
import { TASK_TYPE } from "../utils";
import { useSelector } from "react-redux";
import { toast } from "sonner";

const TABS = [
  { title: "Board View", icon: <MdGridView /> },
  { title: "List View", icon: <FaList /> },
];

const Tasks = () => {
  const params = useParams();
  const { user } = useSelector((state) => state.auth);
  const [searchParams] = useSearchParams();
  const [searchTerm] = useState(searchParams.get("search") || "");

  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const [includeArchived, setIncludeArchived] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("");

  const status = params?.status || "";
  const [importDemoTasks, { isLoading: isImporting }] =
    useImportDemoTasksMutation();

  const { data, isLoading, refetch } = useGetAllTaskQuery({
    strQuery: status,
    isTrashed: "",
    search: searchTerm,
    category: categoryFilter,
    includeArchived,
  });

  useEffect(() => {
    refetch();
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [open]);

  const handleImportDemoData = async () => {
    try {
      const res = await importDemoTasks({ limit: 30 }).unwrap();
      toast.success(res?.message || "Demo tasks imported successfully.");
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  return isLoading ? (
    <div className='py-4 animate-fade-in-up'>
      <div className='flex justify-between mb-6'>
        <Skeleton className='h-8 w-40' />
        <Skeleton className='h-10 w-44' />
      </div>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className='surface-card p-4'>
            <Skeleton className='h-4 w-24 mb-3' />
            <Skeleton className='h-5 w-2/3 mb-4' />
            <Skeleton className='h-24 w-full mb-3' />
            <Skeleton className='h-4 w-1/2' />
          </div>
        ))}
      </div>
    </div>
  ) : (
    <div className='w-full animate-fade-in-up'>
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4'>
        <Title title={status ? `${status} Tasks` : "Tasks"} />

        {!status && user?.isAdmin && (
          <div className='flex gap-2 self-start sm:self-auto'>
            <Button
              label='Import Demo Data'
              icon={<MdOutlineFileDownload className='text-lg' />}
              className='flex flex-row-reverse gap-1 items-center bg-white border border-gray-300 text-gray-700 rounded-md py-2 2xl:py-2.5 disabled:opacity-60 disabled:cursor-not-allowed'
              onClick={handleImportDemoData}
              disabled={isImporting}
              isLoading={isImporting}
            />
            <Button
              label='Create Task'
              icon={<IoMdAdd className='text-lg' />}
              className='flex flex-row-reverse gap-1 items-center bg-blue-600 text-white rounded-md py-2 2xl:py-2.5'
              onClick={() => setOpen(true)}
            />
          </div>
        )}
      </div>
      {!status && (
        <div className='flex flex-wrap gap-2 mb-3'>
          <input
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            placeholder='Filter by category'
            className='px-3 py-2 rounded-md border border-emerald-200 bg-white text-[#065f46]'
          />
          <button
            type='button'
            onClick={() => setIncludeArchived((prev) => !prev)}
            className='px-3 py-2 rounded-md border border-emerald-200 bg-white text-[#065f46]'
          >
            {includeArchived ? "Hide Archived" : "Show Archived"}
          </button>
        </div>
      )}

      <div>
        <Tabs tabs={TABS} setSelected={setSelected}>
          {!status && (
            <div className='w-full flex justify-between gap-4 md:gap-x-12 py-4'>
              <TaskTitle label='To Do' className={TASK_TYPE.todo} />
              <TaskTitle
                label='In Progress'
                className={TASK_TYPE["in progress"]}
              />
              <TaskTitle label='Completed' className={TASK_TYPE.completed} />
            </div>
          )}

          {selected === 0 ? (
            <BoardView tasks={data?.tasks} />
          ) : (
            <Table tasks={data?.tasks} />
          )}
        </Tabs>
      </div>
      <AddTask open={open} setOpen={setOpen} />
    </div>
  );
};

export default Tasks;
