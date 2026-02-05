export default function Dashboard() {
  return (
    <div>
      {/* Welcome */}
      <h1 className="mb-6 text-xl font-medium text-slate-700">
        Welcome Admin: <span className="font-normal">Shubham Singh</span>
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 max-w-4xl">
        {/* Total Users */}
        <div className="rounded-lg bg-white p-6 shadow-md">
          <p className="text-sm text-slate-600">Total Users</p>
          <p className="mt-4 text-2xl font-semibold text-slate-800">
            3
          </p>
        </div>

        {/* Total Droplets */}
        <div className="rounded-lg bg-white p-6 shadow-md">
          <p className="text-sm text-slate-600">Total Droplets</p>
          <p className="mt-4 text-2xl font-semibold text-slate-800">
            0
          </p>
        </div>
      </div>
    </div>
  );
}
