import { Navigate, Outlet } from "react-router-dom"
import { auth } from "@/lib/api"

export default function RequireAuth() {
  if (!auth.token()) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}