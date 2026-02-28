import clsx from "clsx";

const Button = ({
  className,
  label,
  type,
  onClick = () => {},
  icon,
  disabled = false,
  isLoading = false,
}) => {
  return (
    <button
      type={type || "button"}
      className={clsx(
        "btn-micro px-3 py-2 outline-none rounded inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed",
        className
      )}
      onClick={onClick}
      disabled={disabled || isLoading}
    >
      {isLoading ? (
        <span className='inline-flex items-center gap-2'>
          <span className='w-4 h-4 border-2 border-current/40 border-t-current rounded-full animate-spin' />
          <span>{label || "Loading..."}</span>
        </span>
      ) : (
        <>
          <span>{label}</span>
          {icon && icon}
        </>
      )}
    </button>
  );
};

export default Button;
