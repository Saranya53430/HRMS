import { Badge, Button, Card, PageHeader } from "../../components/common";
import { useState } from "react";
const employees = [
  { id: 1, name: "Anjali Nair", dept: "Engineering", basic: 60000, hra: 24000,incentive:5000, deductions: 7200, status: "Paid" },
  { id: 2, name: "Rahul Menon", dept: "Design", basic: 45000, hra: 18000,incentive:3000, deductions: 5400, status: "Paid" },
  { id: 3, name: "Sneha Pillai", dept: "HR", basic: 40000, hra: 16000,incentive:0, deductions: 4800, status: "Pending" },
];
const format = (n) => "Rs. " + n.toLocaleString("en-IN");
const calculateSalary = (e) => {
  const gross = e.basic + e.hra + (e.incentive || 0);
  const pf = Math.round(e.basic * 0.12);
  const net = gross - pf;
  return { gross, pf, net };
};


export  function PayrollPage() {
  const [selected,setSelected]=useState(null);
  const totalNet = employees.reduce(
    (sum, e) => sum + calculateSalary(e).net,
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payroll"
        description="Salary structure, monthly payroll and payslips"
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card title="Total Employees">
          <p className="text-3xl font-bold">{employees.length}</p>
        </Card>
        <Card title="Net Payroll">
          <p className="text-3xl font-bold">{format(totalNet)}</p>
        </Card>
        <Card title="Pending">
          <p className="text-3xl font-bold">
            {employees.filter((e) => e.status === "Pending").length}
          </p>
        </Card>
      </div>
       <Card
        title="Salary Structure"
        action={<Button>Run Payroll</Button>}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2">Employee</th>
                <th>Department</th>
                <th>Basic</th>
                <th>HRA</th>
                <th>Incentive</th>
                <th>PF Deduction</th>
                <th>Net Salary</th>
                <th>Status</th>
                <th>Payslip</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.id} className="border-b">
                  <td className="py-3 font-medium">{e.name}</td>
                  <td>{e.dept}</td>
                  <td>{format(e.basic)}</td>
                  <td>{format(e.hra)}</td>
                  <td>{format(e.incentive)}</td>
                  <td>{format(calculateSalary(e).pf)}</td>
                  <td className="font-semibold">
                    {format(calculateSalary(e).net)}
                  </td>
                  <td>
                    <Badge>{e.status}</Badge>
                  </td>
                  <td><button onClick={() => setSelected(e)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {selected && (
  <Card>
    <h3>Payslip - {selected.name}</h3>
    <p>Department: {selected.dept}</p>
    <p>Basic: {format(selected.basic)}</p>
    <p>HRA: {format(selected.hra)}</p>
    <p>Incentive: {format(selected.incentive)}</p>
    <p>PF: {format(calculateSalary(selected).pf)}</p>
    <p>Net Salary: {format(calculateSalary(selected).net)}</p>
    <button onClick={() => setSelected(null)}>Close</button>
  </Card>
)}
    </div>  
  );
}

