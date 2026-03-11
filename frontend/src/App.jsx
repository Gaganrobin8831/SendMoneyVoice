import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import "./App.css";
// import TestVoice from "./pages/speaker";
import TestLogin from "./pages/login";
// import Navbar from "./components/Navbar/Nav";
import Dashboard from "./pages/Dashboard";
import Navbar from "./components/Navbar/Nav";
import AdminNavbar from "./components/AdminNav";
import { authContext } from "./context/authContext";
import { useContext } from "react";
import AdminDashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";
import Transactions from "./pages/admin/Transactions";
import AddAmount from "./pages/admin/AddAmount";
import SendMoney from "./pages/sendMoney";

// import AddPayment from "./pages/AddPayment";

function App() {

  const {  type } = useContext(authContext)
  return (
      <>
      {
        type ? type === "admin" ? <AdminNavbar key={"admin-nav"} notificationCount={3} /> : <Navbar userName="John Doe" notificationCount={3} /> : <Navbar userName="John Doe" notificationCount={3} />
      }
      {/* <Navbar userName="John Doe" notificationCount={3} />
      <AdminNavbar key={"admin-nav"} notificationCount={3}/> */}
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/reg" element={<Register />} />
        <Route path="/login" element={<TestLogin />} />
        <Route path="/AdminDashboard" element={<AdminDashboard />} />
            <Route path="/Users" element={<Users />} />
                <Route path="/Transactions" element={<Transactions />} />
        <Route path="/AddAmount" element={<AddAmount />} />
        <Route path="/SendMoney" element={<SendMoney />} />
      </Routes>
    
      </>
  );
}

export default App;