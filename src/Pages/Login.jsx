import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bounce, ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const SERVER_API = import.meta.env.VITE_API_URL || "";

function Login() {
  const [username, setUname] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const verifyUser = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!username || !password) {
      toast.error("Please enter username and password", {
        position: "top-center",
        autoClose: 2500,
        transition: Bounce,
      });
      return;
    }

    setLoading(true);
    try {
      const resp = await axios.post(`${SERVER_API}/api/user/signin`, {
        username: username,
        password: password,
      });

      const data = resp?.data ?? {};

      // Extract token, admin flag, and status in a flexible way
      const token = data.token || data.authToken || data?.user?.token;
      const isAdminFlag = data.admin === true || data?.user?.admin === true;
      const status = data.status || data?.user?.status;

      if (!token) {
        // If backend returns token in a different shape, inspect resp in console
        console.warn("Login: no token returned from server", data);
        toast.error("Login failed: no token returned", {
          position: "top-center",
          autoClose: 3000,
          transition: Bounce,
        });
        setLoading(false);
        return;
      }

      // Save token & role consistently for PrivateRoutes (role is checked in localStorage)
      localStorage.setItem("token", token);

      if (isAdminFlag) {
        localStorage.setItem("role", "admin");
        if (data.user)
          localStorage.setItem("currentUser", JSON.stringify(data.user));
        toast.success("Welcome Admin", {
          position: "top-center",
          autoClose: 1500,
          transition: Bounce,
        });
        navigate("/admin/home");
        setLoading(false);
        return;
      }

      // If status is active -> user
      if (status && String(status).toLowerCase() === "active") {
        localStorage.setItem("role", "user");
        if (data.userId) localStorage.setItem("uid", data.userId);
        if (data.user)
          localStorage.setItem("currentUser", JSON.stringify(data.user));
        toast.success("Login successful", {
          position: "top-center",
          autoClose: 1500,
          transition: Bounce,
        });
        navigate("/user/home");
        setLoading(false);
        return;
      }

      // If backend uses a different signal (like data.role)
      if (data.role) {
        localStorage.setItem("role", data.role);
        if (data.user)
          localStorage.setItem("currentUser", JSON.stringify(data.user));
        toast.success("Login successful", {
          position: "top-center",
          autoClose: 1500,
          transition: Bounce,
        });
        // navigate based on role
        if (data.role === "admin") navigate("/admin/home");
        else navigate("/user/home");
        setLoading(false);
        return;
      }

      // otherwise restricted
      toast.error("Restricted!", {
        position: "top-center",
        autoClose: 2500,
        transition: Bounce,
      });
    } catch (err) {
      console.error("Login error:", err);
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err.message ||
        "Login failed";
      toast.error(message, {
        position: "top-center",
        autoClose: 3000,
        transition: Bounce,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section
        className="min-h-screen bg-cover bg-center flex items-center justify-center relative"
        style={{
          backgroundImage:
            "url('https://images.pexels.com/photos/6774432/pexels-photo-6774432.jpeg')",
        }}
      >
        <div className="absolute inset-0 bg-[rgba(0,0,0,0.5)]" />

        <div className="relative z-20 flex flex-col items-center justify-center px-6 w-full max-w-md">
          <div className="w-full bg-white rounded-2xl shadow-2xl overflow-hidden mt-2">
            <div className="p-4 space-y-4">
              <p className="text-sm text-gray-500 text-center">
                Sign in to continue to your dashboard
              </p>

              <form className="space-y-5" onSubmit={verifyUser}>
                <div>
                  <label
                    htmlFor="email"
                    className="block mb-2 text-sm font-medium text-gray-700"
                  >
                    Email
                  </label>
                  <input
                    type="text"
                    onChange={(e) => setUname(e.target.value)}
                    value={username}
                    name="email"
                    id="email"
                    placeholder="name@company.com"
                    required
                    className="w-full p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition duration-200"
                    aria-label="username"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block mb-2 text-sm font-medium text-gray-700"
                  >
                    Password
                  </label>
                  <input
                    type="password"
                    onChange={(e) => setPassword(e.target.value)}
                    value={password}
                    name="password"
                    id="password"
                    placeholder="••••••••"
                    required
                    className="w-full p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition duration-200"
                    aria-label="password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-purple-500 hover:bg-purple-600 text-white py-3 rounded-xl font-semibold shadow-md transition duration-200 disabled:opacity-60"
                >
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>
            </div>
          </div>
        </div>

        <ToastContainer
          position="top-right"
          autoClose={2500}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick={false}
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
          transition={Bounce}
        />
      </section>
    </>
  );
}

export default Login;
