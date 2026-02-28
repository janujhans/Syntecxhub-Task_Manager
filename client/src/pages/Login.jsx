import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button, Loading, Textbox } from "../components";
import {
  useForgotPasswordMutation,
  useLoginMutation,
  useRegisterMutation,
} from "../redux/slices/api/authApiSlice";
import { setCredentials } from "../redux/slices/authSlice";
import { useEffect, useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

const Login = () => {
  const { user } = useSelector((state) => state.auth);
  const [isSignupMode, setIsSignupMode] = useState(false);
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading: isLoggingIn }] = useLoginMutation();
  const [registerUser, { isLoading: isSigningUp }] = useRegisterMutation();
  const [forgotPassword, { isLoading: isSendingReset }] =
    useForgotPasswordMutation();

  const handleLogin = async (data) => {
    try {
      const res = await login(data).unwrap();

      dispatch(setCredentials(res));
      navigate("/");
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  const handleSignup = async (data) => {
    if (data.password !== data.confirmPassword) {
      toast.warning("Passwords don't match");
      return;
    }

    try {
      await registerUser({
        name: data.name,
        title: data.username,
        email: data.email,
        password: data.password,
        role: "User",
        isAdmin: false,
      }).unwrap();

      toast.success("Account created successfully. Please log in.");
      setIsSignupMode(false);
      reset({
        email: data.email,
        password: "",
      });
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  const toggleMode = () => {
    setIsSignupMode((prev) => !prev);
    setIsForgotMode(false);
    setShowCreatePassword(false);
    setShowConfirmPassword(false);
    reset();
  };

  const handleForgotPassword = async (data) => {
    try {
      const res = await forgotPassword({ email: data.email }).unwrap();
      toast.success("Reset link generated.");
      if (res?.resetUrl) {
        toast.info(`Demo reset link: ${res.resetUrl}`);
      }
      setIsForgotMode(false);
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  useEffect(() => {
    user && navigate("/dashboard");
  }, [user]);

  const isLoading = isLoggingIn || isSigningUp || isSendingReset;

  return (
    <div className='w-full min-h-screen flex items-center justify-center flex-col lg:flex-row bg-[#f0fdf4] dark:bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#065f46] via-[#043a2f] to-[#022c22]'>
      <div className='w-full md:w-auto flex gap-0 md:gap-40 flex-col md:flex-row items-center justify-center'>
        <div className='h-full w-full lg:w-2/3 flex flex-col items-center justify-center'>
          <div className='w-full md:max-w-lg 2xl:max-w-3xl flex flex-col items-center justify-center gap-5 md:gap-y-10 2xl:-mt-20'>
            <span className='flex gap-1 py-1 px-3 border rounded-full text-sm md:text-base dark:border-emerald-800 dark:text-emerald-200 border-emerald-200 text-[#065f46]'>
              Manage all your task in one place!
            </span>
            <p className='flex flex-col gap-0 md:gap-4 text-4xl md:text-6xl 2xl:text-7xl font-black text-center dark:text-emerald-100 text-[#064e3b]'>
              <span>Cloud-based</span>
              <span>Task Manager</span>
            </p>

            <div className='cell'>
              <div className='circle rotate-in-up-left'></div>
            </div>
          </div>
        </div>

        <div className='w-full md:w-1/3 p-4 md:p-1 flex flex-col justify-center items-center'>
          <form
            onSubmit={handleSubmit(
              isForgotMode
                ? handleForgotPassword
                : isSignupMode
                ? handleSignup
                : handleLogin
            )}
            className='form-container w-full md:w-[400px] flex flex-col gap-y-8 bg-white dark:bg-[#043a2f] px-10 pt-14 pb-14'
          >
            <div>
              <p className='text-blue-600 text-3xl font-bold text-center'>
                {isSignupMode ? "Create account" : "Welcome back!"}
              </p>
              <p className='text-center text-base text-gray-700 dark:text-gray-500'>
                {isForgotMode
                  ? "Enter your email to receive a reset link."
                  : isSignupMode
                  ? "Sign up to get started."
                  : "Keep all your credetials safe!"}
              </p>
            </div>
            <div className='flex flex-col gap-y-5'>
              {isSignupMode && !isForgotMode && (
                <>
                  <Textbox
                    placeholder='John Doe'
                    type='text'
                    name='name'
                    label='Full Name'
                    className='w-full rounded-full'
                    register={register("name", {
                      required: "Full name is required!",
                    })}
                    error={errors.name ? errors.name.message : ""}
                  />
                  <Textbox
                    placeholder='johndoe'
                    type='text'
                    name='username'
                    label='Username'
                    className='w-full rounded-full'
                    register={register("username", {
                      required: "Username is required!",
                    })}
                    error={errors.username ? errors.username.message : ""}
                  />
                </>
              )}
              <Textbox
                placeholder='you@example.com'
                type='email'
                name='email'
                label='Email Address'
                className='w-full rounded-full'
                register={register("email", {
                  required: "Email Address is required!",
                })}
                error={errors.email ? errors.email.message : ""}
              />

              {!isSignupMode && !isForgotMode ? (
                <>
                  <Textbox
                    placeholder='password'
                    type='password'
                    name='password'
                    label='Password'
                    className='w-full rounded-full'
                    register={register("password", {
                      required: "Password is required!",
                    })}
                    error={errors.password ? errors.password?.message : ""}
                  />
                  <button
                    type='button'
                    onClick={() => {
                      setIsForgotMode(true);
                      setIsSignupMode(false);
                      reset({ email: "" });
                    }}
                    className='text-sm text-gray-600 hover:underline cursor-pointer text-left'
                  >
                    Forgot Password?
                  </button>
                </>
              ) : (
                !isForgotMode && (
                <>
                  <div className='w-full flex flex-col gap-1'>
                    <span className='text-slate-900 dark:text-gray-500'>
                      Create Password
                    </span>
                    <div className='relative'>
                      <input
                        type={showCreatePassword ? "text" : "password"}
                        placeholder='Create password'
                        className='w-full rounded-full bg-transparent px-3 py-2.5 2xl:py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-300 dark:placeholder-gray-700 text-gray-900 dark:text-white outline-none text-base focus:ring-2 ring-blue-300 pr-10'
                        {...register("password", {
                          required: "Create password is required!",
                        })}
                      />
                      <button
                        type='button'
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-500'
                        onClick={() =>
                          setShowCreatePassword((prev) => !prev)
                        }
                      >
                        {showCreatePassword ? <FiEyeOff /> : <FiEye />}
                      </button>
                    </div>
                    {errors.password && (
                      <span className='text-xs text-[#f64949fe] mt-0.5'>
                        {errors.password.message}
                      </span>
                    )}
                  </div>

                  <div className='w-full flex flex-col gap-1'>
                    <span className='text-slate-900 dark:text-gray-500'>
                      Confirm Password
                    </span>
                    <div className='relative'>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder='Confirm password'
                        className='w-full rounded-full bg-transparent px-3 py-2.5 2xl:py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-300 dark:placeholder-gray-700 text-gray-900 dark:text-white outline-none text-base focus:ring-2 ring-blue-300 pr-10'
                        {...register("confirmPassword", {
                          required: "Confirm password is required!",
                        })}
                      />
                      <button
                        type='button'
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-500'
                        onClick={() =>
                          setShowConfirmPassword((prev) => !prev)
                        }
                      >
                        {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <span className='text-xs text-[#f64949fe] mt-0.5'>
                        {errors.confirmPassword.message}
                      </span>
                    )}
                  </div>
                </>
                )
              )}

              <p className='text-sm text-gray-600 text-center'>
                {isForgotMode
                  ? "Remember your password? "
                  : isSignupMode
                  ? "Already have an account? "
                  : "Don't have an account? "}
                <button
                  type='button'
                  onClick={() => {
                    if (isForgotMode) {
                      setIsForgotMode(false);
                      reset();
                      return;
                    }
                    toggleMode();
                  }}
                  className='text-blue-600 hover:underline font-medium'
                >
                  {isForgotMode
                    ? "Log in"
                    : isSignupMode
                    ? "Log in"
                    : "Create an account!"}
                </button>
              </p>
            </div>
            {isLoading ? (
              <Loading />
            ) : (
              <Button
                type='submit'
                label={
                  isForgotMode
                    ? "Send reset link"
                    : isSignupMode
                    ? "Sign up"
                    : "Log in"
                }
                className='w-full h-10 bg-blue-700 text-white rounded-full'
              />
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
