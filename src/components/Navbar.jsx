import { FaBars, FaExpand } from "react-icons/fa";

export default function Navbar() {
  return (
    <header className="flex h-14 items-center justify-between border-b bg-white px-6">
      {/* Left icons */}
      <div className="flex items-center gap-4 text-slate-600">
        <FaBars className="cursor-pointer" />
        <FaExpand className="cursor-pointer" />
      </div>

      {/* User */}
      <div className="flex items-center gap-3 rounded bg-slate-200 px-4 py-2">
        <span className="text-sm font-medium">shubham</span>
        <div className="relative">
          <div className="h-6 w-6 rounded-full bg-slate-400" />
          <span className="absolute -right-1 -bottom-1 h-2 w-2 rounded-full bg-green-500" />
        </div>
      </div>
    </header>
  );
}
