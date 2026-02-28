import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Button, Loading, Textbox } from "../components";
import { useResetPasswordMutation } from "../redux/slices/api/authApiSlice";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    if (data.password !== data.confirmPassword) {
      toast.warning("Passwords do not match.");
      return;
    }

    try {
      const res = await resetPassword({
        token,
        data: { password: data.password },
      }).unwrap();
      toast.success(res?.message || "Password reset successfully.");
      navigate("/log-in");
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  return (
    <div className='w-full min-h-screen flex items-center justify-center px-4 bg-[#f0fdf4]'>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className='surface-card w-full max-w-md p-8 space-y-5'
      >
        <h2 className='text-2xl font-bold text-[#064e3b]'>Reset Password</h2>
        <Textbox
          placeholder='New password'
          type='password'
          name='password'
          label='New Password'
          className='w-full rounded'
          register={register("password", { required: "Password is required" })}
          error={errors.password?.message}
        />
        <Textbox
          placeholder='Confirm password'
          type='password'
          name='confirmPassword'
          label='Confirm Password'
          className='w-full rounded'
          register={register("confirmPassword", {
            required: "Confirm password is required",
          })}
          error={errors.confirmPassword?.message}
        />
        {isLoading ? (
          <Loading />
        ) : (
          <Button
            type='submit'
            label='Reset Password'
            className='w-full bg-blue-700 text-white rounded-md'
          />
        )}
      </form>
    </div>
  );
};

export default ResetPassword;
