import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { Toaster } from "@/components/ui/sonner"
import RequireAuth from "@/components/RequireAuth"
import AppShell from "@/components/AppShell"
import Login from "@/pages/Login"
import Signup from "@/pages/Signup"
import Dashboard from "@/pages/Dashboard"
import Keys from "@/pages/Keys"
import Providers from "@/pages/Providers"
import Models from "@/pages/Models"
import Teams from "@/pages/Teams"
import Logs from "@/pages/Logs"
import Clients from "@/pages/Clients"
import Settings from "@/pages/Settings"
import { auth } from "@/lib/api"

function RootRedirect() {
  return <Navigate to={auth.token() ? "/dashboard" : "/login"} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route element={<RequireAuth />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/keys" element={<Keys />} />
            <Route path="/providers" element={<Providers />} />
            <Route path="/models" element={<Models />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/logs" element={<Logs />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>
        <Route path="/" element={<RootRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="bottom-right" />
    </BrowserRouter>
  )
}