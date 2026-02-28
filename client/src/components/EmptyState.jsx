import { MdOutlineInbox } from "react-icons/md";

const EmptyState = ({ title = "No data available", message = "Try adding new items or adjusting your filters." }) => {
  return (
    <div className='surface-card w-full py-12 px-4 flex flex-col items-center justify-center text-center animate-fade-in-up'>
      <div className='w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center mb-4'>
        <MdOutlineInbox className='text-4xl text-emerald-700 dark:text-emerald-300' />
      </div>
      <h4 className='text-lg font-semibold text-[#064e3b] dark:text-emerald-100'>{title}</h4>
      <p className='text-sm text-emerald-800/70 dark:text-emerald-200/70 mt-1 max-w-md'>
        {message}
      </p>
    </div>
  );
};

export default EmptyState;
