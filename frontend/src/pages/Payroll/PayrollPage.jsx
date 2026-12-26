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
  const esi = gross <=21000? Math.round(gross*0.0075):0;
  const tax = Math.round(gross*0.05);
  const net = gross - pf - esi - tax;
  return { gross, pf,esi,tax, net };
};


export  function PayrollPage() {
  const [selected,setSelected]=useState(null);
  const [paid, setPaid]=useState(()=>localStorage.getItem("paid")==="true"
);
  const [search, setSearch]=useState("")
  const [month, setMonth]=useState("2026-12");
  const totalNet = employees.reduce(
    (sum, e) => sum + calculateSalary(e).net,
    0
  );
  const totalGross = employees.reduce((sum, e) => sum + calculateSalary(e).gross,0);
  const totalDeductions = totalGross - totalNet;
  const paidCount = paid ? employees.length : employees.filter((e) => e.status === "Paid").length;
  const pendingCount = paid ? 0 : employees.filter((e) => e.status === "Pending").length;
  const filtered =employees.filter((e) => e.name.toLowerCase().includes(search.toLowerCase()));
  const exportCSV = () => {
  const rows = filtered.map((e) => {
    const s = calculateSalary(e);
    return [e.name, e.dept, s.gross, s.pf, s.esi, s.tax, s.net].join(",");
  });
  const csv = "Name,Department,Gross,PF,ESI,Tax,Net\n" + rows.join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "payroll.csv";
  a.click();
};

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payroll"
        description="Salary structure, monthly payroll and payslips"
      />

      <div className="grid gap-4 grid-cols-4">
        <Card title="Total Employees">
          <p className="text-3xl font-bold">{employees.length}</p>
        </Card>
        <Card title="Net Payroll">
          <p className="text-3xl font-bold">{format(totalNet)}</p>
        </Card>
        <Card title="Pending">
          <p className="text-3xl font-bold">
{pendingCount}          </p>
        </Card>
<Card title="Paid"><p className="text-3xl font-bold">{paidCount}</p></Card>
      </div>
      <div className="flex gap-3">
      <input type="month" value={month} onChange={(e) => { setMonth(e.target.value); setPaid(localStorage.getItem("paid-" + e.target.value) === "true"); }} className="rounded-xl border px-4 py-2" />
      <p className="whitespace-nowrap font-semibold">Status: {paid ? "paid" : "Draft"}</p>

      <input
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  placeholder="Search employee..."
  className="w-full rounded-xl border px-4 py-2"
/></div>
<Button onClick={exportCSV}>Export CSV</Button>
<div><h3>Payroll Summary - { month }</h3><p>Total Gross: {format(totalGross)} | Total Deductions: {format(totalDeductions)} | Total Net: {format(totalNet)}</p></div>

       <Card
        title="Salary Structure"
        action={<Button onClick={() =>{setPaid(true);localStorage.setItem("paid-"+month,"true")}}>Run Payroll</Button>}
      >
        <div className="overflow-x-auto">
          <table className="min-w-[1100px] w-full whitespace-nowrap text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2">Employee</th>
                <th>Department</th>
                <th>Basic</th>
                <th>HRA</th>
                <th>Incentive</th>
                <th>PF Deduction</th>
                <th>ESI</th>
                <th>Tax</th>
                <th>Net Salary</th>
                <th>Status</th>
                <th>Payslip</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id} className="border-b">
                  <td className="py-3 font-medium">{e.name}</td>
                  <td>{e.dept}</td>
                  <td>{format(e.basic)}</td>
                  <td>{format(e.hra)}</td>
                  <td>{format(e.incentive)}</td>
                  <td>{format(calculateSalary(e).pf)}</td>
                  <td>{format(calculateSalary(e).esi)}</td>
                  <td>{format(calculateSalary(e).tax)}</td>
                  <td className="font-semibold">
                    {format(calculateSalary(e).net)}
                  </td>
                  <td>
                    <Badge>{paid?"Paid":e.status}</Badge>
                  </td>
                  <td><button onClick={() => setSelected(e)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {selected && ( <div id="payslip">
  <Card id="payslip">
    <h3 className="text-xl font-bold text-center">Payslip - {selected.name}</h3>
    <p>Payroll period: {month}</p>
    <p>Department: {selected.dept}</p>
    <p>Basic: {format(selected.basic)}</p>
    <p>HRA: {format(selected.hra)}</p>
    <p>Incentive: {format(selected.incentive)}</p>
    <p>Gross Salary: {format(selected.basic + selected.hra + selected.incentive)}</p>
    <p>PF: {format(calculateSalary(selected).pf)}</p>
    <p>ESI: {format(calculateSalary(selected).esi)}</p>
    <p>Tax: {format(calculateSalary(selected).tax)}</p>
    <p>Total Deductions: {format(calculateSalary(selected).pf + calculateSalary(selected).esi + calculateSalary(selected).tax)}</p>
    <p className="font-bold text-lg mt-2">Net Salary: {format(calculateSalary(selected).net)}</p>
    <button className="print:hidden border px-3 py-1 rounded mr-2" onClick={() => setSelected(null)}>Close</button>
    <button className="print:hidden border px-3 py-1 rounded" style={{ marginLeft:'10px' }} onClick={() => window.print()}>Print Payslip</button>
  </Card>
  </div>
)}
    </div>  
  );
}

