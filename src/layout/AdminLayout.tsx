import { Outlet } from "react-router-dom"
import Navbar from "./Navbar"
import Footer from "./Footer"

export default function AdminLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar variant="admin" />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}