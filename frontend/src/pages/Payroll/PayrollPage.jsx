import { Badge, Button, Card, PageHeader } from "../../components/common";

const employees = [
  { id: 1, name: "Anjali Nair", dept: "Engineering", basic: 60000, hra: 24000, deductions: 7200, status: "Paid" },
  { id: 2, name: "Rahul Menon", dept: "Design", basic: 45000, hra: 18000, deductions: 5400, status: "Paid" },
  { id: 3, name: "Sneha Pillai", dept: "HR", basic: 40000, hra: 16000, deductions: 4800, status: "Pending" },
];
const format = (n) => "Rs. " + n.toLocaleString("en-IN");

export  function PayrollPage() {
  const totalNet = employees.reduce(
    (sum, e) => sum + e.basic + e.hra - e.deductions,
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
                <th>Deductions</th>
                <th>Net Salary</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.id} className="border-b">
                  <td className="py-3 font-medium">{e.name}</td>
                  <td>{e.dept}</td>
                  <td>{format(e.basic)}</td>
                  <td>{format(e.hra)}</td>
                  <td>{format(e.deductions)}</td>
                  <td className="font-semibold">
                    {format(e.basic + e.hra - e.deductions)}
                  </td>
                  <td>
                    <Badge>{e.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>  
  );
}

