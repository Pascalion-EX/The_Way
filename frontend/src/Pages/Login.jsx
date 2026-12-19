import React, { useContext, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AppContent } from "../Context/AppContent.js";
import { toast } from "react-toastify";
import axios from "../utils/axios";
import { normalizeAuthEmail, newPasswordError, passwordInputError, PASSWORD_HINT, PASSWORD_MIN_CHARACTERS } from "../../../shared/authValidation.mjs";
import { TERMS_VERSION } from "../../../shared/termsOfService.mjs";

import Navbar from "@/Components/Navbar.jsx";
import { Eye, EyeOff, Phone } from "lucide-react";

const DesktopVisual = () => (
  <div className="relative hidden overflow-hidden lg:block">

    <div className="relative z-10 flex h-full items-center justify-center px-12">
      <div className="max-w-xl">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-gray-700 drop-shadow-md">
          Saint George Church
        </p>

        <h1 className="mt-5 text-5xl font-semibold leading-tight text-gray-900">
          Welcome to the Way&apos;s website.
        </h1>

        <p className="mt-5 text-sm leading-6 text-gray-600">
          Log in to continue using the service tools.
        </p>
      </div>
    </div>
  </div>
);

const Login = () => {
  const navigate = useNavigate();

  const { backendUrl, isLoggedin, authLoading, userData, setIsLoggedin, getUserData, getAuthState } = useContext(AppContent);

  const [state, setState] = useState("Login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [job, setJob] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [invalidCredentials, setInvalidCredentials] = useState(false);
  const credentialsRevision = useRef(0);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [role, setRole] = useState("");
  const [roleOpen, setRoleOpen] = useState(false);

const roleOptions = [
  { label: "Parent", value: "parent" },
  { label: "Other", value: "unAssigned" },
];

  const [loading, setLoading] = useState(false);

  const clearCredentialError = () => {
    credentialsRevision.current += 1;
    setInvalidCredentials(false);
  };

  const changeMode = (mode) => {
    clearCredentialError();
    setShowPassword(false);
    setAcceptedTerms(false);
    setState(mode);
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (loading || authLoading || isLoggedin) return;

    if (!normalizeAuthEmail(email)) {
      toast.error("Enter one valid email address");
      return;
    }
    const passwordError = state === "Sign Up" ? newPasswordError(password) : passwordInputError(password);
    if (passwordError) {
      toast.error(passwordError);
      return;
    }
    if (state === "Sign Up" && !acceptedTerms) {
      toast.error("You must accept the Terms of Service to create an account.");
      return;
    }

    const submittedRevision = credentialsRevision.current;
    try {
      setInvalidCredentials(false);
      setLoading(true);
      axios.defaults.withCredentials = true;

      if (state === "Sign Up") {
        const { data } = await axios.post(`${backendUrl}/api/auth/register`, {
          name,
          email,
          password,
          phone,
          ...(role === "parent" ? { job: job.trim() } : {}),
          role,
          acceptedTerms,
          termsVersion: TERMS_VERSION,
        });

        if (data.success) {
          setIsLoggedin(true);
          await getUserData();
          toast.success(data.message || "Account created successfully");
          navigate("/");
        } else {
          toast.error(data.message || "Registration failed");
        }
      } else {
        const { data } = await axios.post(`${backendUrl}/api/auth/login`, {
          email,
          password,
        });

        if (data.success) {
          setIsLoggedin(true);
          await getUserData();
          toast.success(data.message || "Logged in successfully");
          navigate("/");
        } else {
          toast.error(data.message || "Login failed");
        }
      }
    } catch (error) {
      if (state === "Login" && error.response?.status === 401) {
        if (submittedRevision === credentialsRevision.current) setInvalidCredentials(true);
        return;
      }
      if (error.response?.data?.code === "ALREADY_AUTHENTICATED") {
        // Another tab may have signed in after this form was opened.
        await getAuthState();
        return;
      }
      if (error.response?.data?.code === "TERMS_VERSION_MISMATCH") {
        setAcceptedTerms(false);
      }
      // The shared response handler already displays the ban notification.
      if (error.response?.data?.code !== "ACCOUNT_BANNED") {
        toast.error(error.response?.data?.message || error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Restore the cookie-backed session before allowing another sign-in.
  if (authLoading || (isLoggedin && !userData)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status">
        Checking your session…
      </div>
    );
  }
  if (isLoggedin) {
    return <Navigate to={userData.isAccountVerified ? "/" : "/email-verify"} replace />;
  }

  return (
  <div className="relative isolate flex flex-1 flex-col overflow-x-hidden text-gray-900 bg-transparent">
    <Navbar />

    <div className="grid flex-1 grid-cols-1 lg:grid-cols-2">
      <DesktopVisual />

      {/* Form */}
      <main
        className="
          min-w-0
          flex
          items-start
          justify-center
          px-4
          pb-10
          pt-32
          sm:px-8
          sm:pt-36
          lg:min-h-0
          lg:items-center
          lg:px-16
          lg:py-24
        "
      >
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">

            <h1 className="break-words text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
              {state === "Login"
                ? "Welcome back"
                : "Create account"}
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500 sm:text-base">
              {state === "Login"
                ? "Please log in to continue."
                : "Start your journey with Christ."}
            </p>

            <form
              onSubmit={onSubmitHandler}
              className="mt-8 space-y-4"
            >
              {state === "Sign Up" && (
                <div className="relative w-full">
                  <input
                    type="text"
                    id="name-input"
                    placeholder=" "
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="
                      peer
                      h-12
                      w-full
                      rounded-xl
                      border
                      border-gray-300
                      bg-transparent
                      px-4
                      pb-1
                      pt-4
                      text-sm
                      outline-none
                      transition
                      focus:border-indigo-500
                      focus:ring-2
                      focus:ring-indigo-500
                    "
                  />

                  <label
                    htmlFor="name-input"
                    className="
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      bg-white
                      px-1
                      text-sm
                      text-gray-500
                      transition-all
                      duration-200

                      peer-focus:left-3
                      peer-focus:top-0
                      peer-focus:text-xs
                      peer-focus:text-indigo-500

                      peer-not-placeholder-shown:left-3
                      peer-not-placeholder-shown:top-0
                      peer-not-placeholder-shown:text-xs
                    "
                  >
                    Full name
                  </label>
                </div>
              )}

              <div className="relative w-full">
                <input
                  type="email"
                  id="email-input"
                  placeholder=" "
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearCredentialError();
                  }}
                  required
                  className="
                    peer
                    h-12
                    w-full
                    rounded-xl
                    border
                    border-gray-300
                    bg-transparent
                    px-4
                    pb-1
                    pt-4
                    text-sm
                    outline-none
                    transition
                    focus:border-indigo-500
                    focus:ring-2
                    focus:ring-indigo-500
                  "
                />

                <label
                  htmlFor="email-input"
                  className="
                    absolute
                    left-4
                    top-1/2
                    -translate-y-1/2
                    bg-white
                    px-1
                    text-sm
                    text-gray-500
                    transition-all
                    duration-200

                    peer-focus:left-3
                    peer-focus:top-0
                    peer-focus:text-xs
                    peer-focus:text-indigo-500

                    peer-not-placeholder-shown:left-3
                    peer-not-placeholder-shown:top-0
                    peer-not-placeholder-shown:text-xs
                  "
                >
                  Email
                </label>
              </div>
              {state === "Sign Up" && (
                <div className="relative w-full">
                  {/* Phone Icon */}
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                    <svg
                      className="h-4 w-4"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M18.427 14.768 17.2 13.542a1.733 1.733 0 0 0-2.45 0l-.613.613a1.732 1.732 0 0 1-2.45 0l-1.838-1.84a1.735 1.735 0 0 1 0-2.452l.612-.613a1.735 1.735 0 0 0 0-2.452L9.237 5.572a1.6 1.6 0 0 0-2.45 0c-3.223 3.2-1.702 6.896 1.519 10.117 3.22 3.221 6.914 4.745 10.12 1.535a1.601 1.601 0 0 0 0-2.456Z"
                      />
                    </svg>
                  </span>

                  {/* Phone Input */}
                  <input
                    type="tel"
                    id="phone-input"
                    placeholder=" "
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="
                      peer
                      h-12
                      w-full
                      rounded-xl
                      border
                      border-gray-300
                      bg-transparent
                      pb-1
                      pl-11
                      pr-4
                      pt-4
                      text-sm
                      outline-none
                      transition
                      focus:border-indigo-500
                      focus:ring-2
                      focus:ring-indigo-500
                    "
                  />

                  {/* Floating Label */}
                  <label
                    htmlFor="phone-input"
                    className="
                      absolute
                      left-11
                      top-1/2
                      -translate-y-1/2
                      bg-white
                      px-1
                      text-sm
                      text-gray-500
                      transition-all
                      duration-200

                      peer-focus:left-3
                      peer-focus:top-0
                      peer-focus:text-xs
                      peer-focus:text-indigo-500

                      peer-not-placeholder-shown:left-3
                      peer-not-placeholder-shown:top-0
                      peer-not-placeholder-shown:text-xs
                    "
                  >
                    Phone Number
                  </label>
                </div>
              )}
              <div className="w-full">
                <div className="relative w-full">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password-input"
                    autoComplete={state === "Sign Up" ? "new-password" : "current-password"}
                    minLength={state === "Sign Up" ? PASSWORD_MIN_CHARACTERS : undefined}
                    aria-invalid={invalidCredentials || undefined}
                    aria-describedby={state === "Sign Up" ? "password-guidance" : invalidCredentials ? "login-password-error" : undefined}
                    placeholder=" "
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearCredentialError();
                    }}
                    required
                    className={`
                      peer
                      h-12
                      w-full
                      rounded-xl
                      border
                      pb-1
                      pl-4
                      pr-14
                      pt-4
                      text-sm
                      outline-none
                      transition
                      focus:ring-2
                      ${invalidCredentials
                        ? "border-red-600 bg-red-50 focus:border-red-600 focus:ring-red-600"
                        : "border-gray-300 bg-transparent focus:border-indigo-500 focus:ring-indigo-500"}
                    `}
                  />

                  <label
                    htmlFor="password-input"
                    className="
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      bg-white
                      px-1
                      text-sm
                      text-gray-500
                      transition-all
                      duration-200

                      peer-focus:left-3
                      peer-focus:top-0
                      peer-focus:text-xs
                      peer-focus:text-indigo-500

                      peer-not-placeholder-shown:left-3
                      peer-not-placeholder-shown:top-0
                      peer-not-placeholder-shown:text-xs
                    "
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-controls="password-input"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-0 top-0 grid size-12 place-items-center rounded-xl text-gray-600 hover:text-indigo-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    {showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                  </button>
                </div>
                {state === "Login" && (
                  <p id="login-password-error" aria-live="polite" className="mt-2 min-h-5 text-sm text-red-700">
                    {invalidCredentials && "Invalid email or password."}
                  </p>
                )}
              </div>
{state === "Sign Up" && <p id="password-guidance" className="text-xs text-gray-600">{PASSWORD_HINT}</p>}
{state === "Sign Up" && (
  <div className="relative w-full">
    {/* Dropdown button */}
    <button
      type="button"
      onClick={() => setRoleOpen(!roleOpen)}
      className="
        flex
        h-12
        w-full
        items-center
        justify-between
        rounded-xl
        border
        border-gray-300
        bg-white
        px-4
        text-sm
        outline-none
        transition
        focus:border-indigo-500
        focus:ring-2
        focus:ring-indigo-500
      "
    >
      <span className={role ? "text-gray-900" : "text-gray-500"}>
        {role
          ? roleOptions.find((option) => option.value === role)?.label
          : "Select Role"}
      </span>

      <svg
        className={`h-4 w-4 transition-transform ${
          roleOpen ? "rotate-180" : ""
        }`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="m6 9 6 6 6-6"
        />
      </svg>
    </button>

    {/* Dropdown list */}
    {roleOpen && (
      <div
        className="
          absolute
          left-0
          top-[54px]
          z-50
          w-full
          overflow-hidden
          rounded-xl
          border
          border-indigo-500
          bg-white
          shadow-lg
        "
      >
        {roleOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => {
              setRole(option.value);
              setRoleOpen(false);
            }}
            className="
              w-full
              px-4
              py-3
              text-left
              text-sm
              text-gray-700
              transition
              hover:bg-indigo-50
              hover:text-indigo-600
            "
          >
            {option.label}
          </button>
        ))}
      </div>
    )}
  </div>
)}
              {state === "Sign Up" && role === "parent" && (
                <div className="relative w-full">
                  <input
                    type="text"
                    id="job-input"
                    name="job"
                    autoComplete="organization-title"
                    maxLength={200}
                    placeholder=" "
                    value={job}
                    onChange={(event) => setJob(event.target.value)}
                    className="peer h-12 w-full rounded-xl border border-gray-300 bg-transparent px-4 pb-1 pt-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor="job-input"
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white px-1 text-sm text-gray-500 transition-all duration-200 peer-focus:left-3 peer-focus:top-0 peer-focus:text-xs peer-focus:text-indigo-500 peer-not-placeholder-shown:left-3 peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs"
                  >
                    Job / occupation (optional)
                  </label>
                </div>
              )}
              {state === "Login" && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      navigate("/reset-password")
                    }
                    className="text-sm font-medium text-gray-500 transition hover:text-indigo-600"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {state === "Sign Up" && (
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <div className="flex items-start gap-3">
                    <input
                      id="signup-terms"
                      name="acceptedTerms"
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(event) => setAcceptedTerms(event.target.checked)}
                      required
                      disabled={loading}
                      className="mt-1 h-4 w-4 shrink-0 rounded border-gray-300 accent-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    />
                    <label htmlFor="signup-terms" className="text-sm leading-6 text-gray-700">
                      I agree to the{" "}
                      <Link to="/terms-of-service" target="_blank" rel="noopener noreferrer" className="font-semibold text-indigo-600 underline underline-offset-4 hover:text-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                        Terms of Service<span className="sr-only"> (opens in a new tab)</span>
                      </Link>.
                    </label>
                  </div>
                  <p className="mt-2 pl-7 text-xs leading-5 text-gray-600">
                    Learn how we handle your information in our{" "}
                    <Link to="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-semibold text-indigo-600 underline underline-offset-4 hover:text-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                      Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
                    </Link>.
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || (state === "Sign Up" && !acceptedTerms)}
                className="h-12 w-full rounded-xl bg-indigo-600 text-sm font-medium text-white shadow-md transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <span key="pending">{state === "Login" ? "Logging in..." : "Creating..."}</span>
                ) : (
                  <span key="ready">{state === "Login" ? "Continue" : "Create account"}</span>
                )}
              </button>
            </form>

            <div className="mt-6 text-center text-sm leading-6 text-gray-500">
              {state === "Login" ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => changeMode("Sign Up")}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    Register
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => changeMode("Login")}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    Login
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>

  </div>
);
};

export default Login;
