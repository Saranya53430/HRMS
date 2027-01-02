import { payrollEmployees, netSalary, formatINR } from '../payrollData';

export default function ManagerPayroll() {
  const team = payrollEmployees.filter(e => e.manager === 'Team Lead');
  const total = team.reduce((s, e) => s + netSalary(e), 0);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-1">Payroll Management</h1>
      <p className="text-gray-500 mb-6">Manager - My team salary details</p>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-gray-500">Team Members</p>
          <h2 className="text-xl font-bold">{team.length}</h2>
        </div>
        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-gray-500">Team Payroll</p>
          <h2 className="text-xl font-bold">{formatINR(total)}</h2>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Employee</th>
              <th className="p-3">Department</th>
              <th className="p-3">Net Salary</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {team.map(e => (
              <tr key={e.id} className="border-t">
                <td className="p-3">{e.name}</td>
                <td className="p-3">{e.department}</td>
                <td className="p-3 font-semibold">{formatINR(netSalary(e))}</td>
                <td className="p-3">{e.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
