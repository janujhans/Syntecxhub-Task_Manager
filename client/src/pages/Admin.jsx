import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AddUser, Button, Loading, Title } from "../components";
import { AddTask } from "../components/tasks";
import { useGetDasboardStatsQuery, useImportDemoTasksMutation } from "../redux/slices/api/taskApiSlice";
import { useGetTeamListsQuery } from "../redux/slices/api/userApiSlice";

const Admin = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [openUser, setOpenUser] = useState(false);
  const [openTask, setOpenTask] = useState(false);

  const { data: stats, isLoading: loadingStats, refetch: refetchStats } = useGetDasboardStatsQuery();
  const { data: team, isLoading: loadingTeam, refetch: refetchTeam } = useGetTeamListsQuery({
    search: "",
  });
  const [importDemoTasks, { isLoading: isImporting }] = useImportDemoTasksMutation();

  if (!user?.isAdmin) return <Navigate to='/dashboard' replace />;

  const handleImportDemoData = async () => {
    try {
      const res = await importDemoTasks({ limit: 30 }).unwrap();
      toast.success(res?.message || "Demo tasks imported successfully.");
      refetchStats();
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  const cards = [
    { label: "Total Tasks", value: stats?.totalTasks || 0 },
    { label: "Completed", value: stats?.tasks?.completed || 0 },
    { label: "In Progress", value: stats?.tasks?.["in progress"] || 0 },
    { label: "Team Members", value: team?.length || 0 },
  ];

  if (loadingStats || loadingTeam) {
    return (
      <div className='py-10'>
        <Loading />
      </div>
    );
  }

  return (
    <div className='w-full animate-fade-in-up'>
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6'>
        <Title title='Admin Panel' />
        <div className='flex gap-2'>
          <Button
            label='Create User'
            className='bg-blue-600 text-white rounded-md'
            onClick={() => setOpenUser(true)}
          />
          <Button
            label='Create Task'
            className='bg-blue-700 text-white rounded-md'
            onClick={() => setOpenTask(true)}
          />
          <Button
            label='Import Demo Data'
            className='bg-white border border-gray-300 text-gray-700 rounded-md disabled:opacity-60 disabled:cursor-not-allowed'
            onClick={handleImportDemoData}
            disabled={isImporting}
            isLoading={isImporting}
          />
        </div>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
        {cards.map((card) => (
          <div key={card.label} className='surface-card p-4'>
            <p className='text-sm text-gray-500 dark:text-gray-400'>{card.label}</p>
            <p className='text-3xl font-bold text-gray-900 dark:text-white'>{card.value}</p>
          </div>
        ))}
      </div>

      <div className='surface-card p-5'>
        <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>Admin Functionalities</h3>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'>
          <Button
            label='Manage Team'
            className='bg-blue-600 text-white rounded-md'
            onClick={() => navigate("/team")}
          />
          <Button
            label='Manage Tasks'
            className='bg-blue-700 text-white rounded-md'
            onClick={() => navigate("/tasks")}
          />
          <Button
            label='User Task Status'
            className='bg-white border border-gray-300 text-gray-700 rounded-md'
            onClick={() => navigate("/status")}
          />
          <Button
            label='Trashed Tasks'
            className='bg-white border border-gray-300 text-gray-700 rounded-md'
            onClick={() => navigate("/trashed")}
          />
          <Button
            label='Refresh Stats'
            className='bg-white border border-gray-300 text-gray-700 rounded-md'
            onClick={() => {
              refetchStats();
              refetchTeam();
            }}
          />
        </div>
      </div>

      <AddUser open={openUser} setOpen={setOpenUser} />
      <AddTask open={openTask} setOpen={setOpenTask} />
    </div>
  );
};

export default Admin;
