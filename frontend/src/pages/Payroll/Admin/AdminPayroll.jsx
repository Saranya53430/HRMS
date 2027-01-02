import { payrollEmployees, netSalary, formatINR } from '../payrollData';

export default function AdminPayroll() {
  const total = payrollEmployees.reduce((s, e) => s + netSalary(e), 0);
  const pending = payrollEmployees.filter(e => e.status === 'Pending').length;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-1">Payroll Management</h1>
      <p className="text-gray-500 mb-6">Admin - Approve and manage payroll</p>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-gray-500">Total Employees</p>
          <h2 className="text-xl font-bold">{payrollEmployees.length}</h2>
        </div>
        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-gray-500">Total Payroll</p>
          <h2 className="text-xl font-bold">{formatINR(total)}</h2>
        </div>
        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-gray-500">Pending Approval</p>
          <h2 className="text-xl font-bold">{pending}</h2>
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
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {payrollEmployees.map(e => (
              <tr key={e.id} className="border-t">
                <td className="p-3">{e.name}</td>
                <td className="p-3">{e.department}</td>
                <td className="p-3 font-semibold">{formatINR(netSalary(e))}</td>
                <td className="p-3">{e.status}</td>
                <td className="p-3">
                  {e.status === 'Pending'
                    ? <button className="bg-blue-600 text-white px-3 py-1 rounded">Approve</button>
                    : <span className="text-green-600">Approved</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
