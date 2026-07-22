/**
 * One-off generator script used to produce dummyBankData.json.
 * Run with: node data/generateDummyData.js
 * Not called by the running app — the JSON output is committed and read by bankService.js.
 */
const fs = require('fs');
const path = require('path');

const CATEGORIES = [
  'Salary',
  'Food',
  'Shopping',
  'Travel',
  'Bills',
  'Healthcare',
  'Education',
  'Entertainment',
  'Investment',
  'Other',
];

const MERCHANTS = {
  Salary: ['Acme Corp Payroll', 'Monthly Salary - Globex Ltd'],
  Food: ['Tesco Superstore', 'Sainsburys', 'Pret A Manger', 'Deliveroo', 'Local Cafe', 'Waitrose'],
  Shopping: ['Amazon UK', 'John Lewis', 'ASOS', 'IKEA', 'Zara', 'Apple Store'],
  Travel: ['Trainline', 'Uber', 'British Airways', 'National Rail', 'Shell Petrol Station'],
  Bills: ['British Gas', 'Thames Water', 'EE Mobile', 'Sky Broadband', 'Council Tax'],
  Healthcare: ['Boots Pharmacy', 'NHS Dental', 'Superdrug', 'Local GP Clinic'],
  Education: ['University Tuition', 'Udemy', 'Amazon Books', 'Coursera'],
  Entertainment: ['Netflix', 'Spotify', 'Cineworld', 'Steam Games', 'PlayStation Store'],
  Investment: ['Vanguard ISA', 'Trading 212', 'Pension Contribution'],
  Other: ['ATM Withdrawal', 'Bank Fee', 'Transfer to Savings', 'Miscellaneous'],
};

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function randomInt(min, max) {
  return Math.floor(randomBetween(min, max + 1));
}

function pick(arr) {
  return arr[randomInt(0, arr.length - 1)];
}

function formatDate(d) {
  return d.toISOString().split('T')[0];
}

function generateAccounts() {
  return [
    {
      id: 'acc_001',
      bankName: 'Monzo Bank',
      accountNumber: '****4821',
      accountType: 'Current',
      currency: 'GBP',
      balance: 3245.67,
    },
    {
      id: 'acc_002',
      bankName: 'Barclays',
      accountNumber: '****9053',
      accountType: 'Savings',
      currency: 'GBP',
      balance: 12890.5,
    },
  ];
}

function generateTransactions(accounts) {
  const transactions = [];
  const today = new Date();
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - 6);

  // Guarantee a monthly salary transaction for realism (6 months)
  for (let m = 0; m < 6; m++) {
    const salaryDate = new Date(startDate);
    salaryDate.setMonth(startDate.getMonth() + m);
    salaryDate.setDate(28);
    transactions.push({
      id: `txn_salary_${m}`,
      accountId: 'acc_001',
      date: formatDate(salaryDate),
      description: pick(MERCHANTS.Salary),
      category: 'Salary',
      amount: Math.round(randomBetween(2800, 3400) * 100) / 100,
      type: 'income',
    });
  }

  let counter = 0;
  while (transactions.length < 150) {
    const category = pick(CATEGORIES.filter((c) => c !== 'Salary'));
    const account = pick(accounts);
    const daysAgo = randomInt(0, 180);
    const date = new Date(today);
    date.setDate(date.getDate() - daysAgo);

    const isInvestment = category === 'Investment';
    const amount =
      category === 'Bills'
        ? Math.round(randomBetween(20, 180) * 100) / 100
        : isInvestment
        ? Math.round(randomBetween(50, 500) * 100) / 100
        : Math.round(randomBetween(3, 250) * 100) / 100;

    transactions.push({
      id: `txn_${counter++}`,
      accountId: account.id,
      date: formatDate(date),
      description: pick(MERCHANTS[category]),
      category,
      amount,
      type: 'expense',
    });
  }

  transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
  return transactions;
}

const accounts = generateAccounts();
const transactions = generateTransactions(accounts);

const data = { accounts, transactions };

fs.writeFileSync(
  path.join(__dirname, 'dummyBankData.json'),
  JSON.stringify(data, null, 2)
);

console.log(`Generated ${accounts.length} accounts and ${transactions.length} transactions.`);
