export const payrollEmployees = [
  { id: 1, name: 'Aarav Menon', department: 'Engineering', manager: 'Team Lead', basic: 60000, allowance: 12000, deduction: 6000, status: 'Paid' },
  { id: 2, name: 'Meera Nair', department: 'HR', manager: 'HR Manager', basic: 50000, allowance: 10000, deduction: 5000, status: 'Paid' },
  { id: 3, name: 'Rahul Das', department: 'Sales', manager: 'Sales Manager', basic: 45000, allowance: 9000, deduction: 4500, status: 'Pending' },
  { id: 4, name: 'Anjali Raj', department: 'Engineering', manager: 'Team Lead', basic: 55000, allowance: 11000, deduction: 5500, status: 'Pending' },
  { id: 5, name: 'Vivek Kumar', department: 'Finance', manager: 'Finance Manager', basic: 52000, allowance: 10400, deduction: 5200, status: 'Paid' },
];

export const netSalary = (e) => e.basic + e.allowance - e.deduction;
export const formatINR = (n) => 'Rs. ' + n.toLocaleString('en-IN');
