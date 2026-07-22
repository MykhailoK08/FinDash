/**
 * bankService.js
 * -----------------------------------------------------------------------
 * BANKING SERVICE LAYER (data-source abstraction)
 *
 * This is the ONLY place in the entire application that knows where
 * banking data comes from. Today it reads from data/dummyBankData.json.
 *
 * To switch to TrueLayer Open Banking in the future:
 *   1. Implement a new module, e.g. services/trueLayerService.js, that
 *      exposes the exact same method signatures as this file
 *      (getAccounts, getTransactions, getDashboardSummary, getBalance,
 *      importDemoData -> rename/alias to importBankData).
 *   2. Swap the require() below (or inject via config/env flag).
 *
 * Controllers and routes NEVER read the JSON file directly and NEVER
 * will call TrueLayer directly — they only ever call this service.
 * That means the frontend, controllers, and MongoDB models do not need
 * to change at all when the data source changes.
 * -----------------------------------------------------------------------
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'dummyBankData.json');

function readRawData() {
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

/**
 * Returns the list of bank accounts from the current data source.
 * Shape: [{ id, bankName, accountNumber, accountType, currency, balance }]
 */
async function getAccounts() {
  const { accounts } = readRawData();
  return accounts;
}

/**
 * Returns the list of transactions from the current data source.
 * Optionally filter by accountId.
 * Shape: [{ id, accountId, date, description, category, amount, type }]
 */
async function getTransactions(accountId = null) {
  const { transactions } = readRawData();
  if (accountId) {
    return transactions.filter((t) => t.accountId === accountId);
  }
  return transactions;
}

/**
 * Returns the combined balance across all accounts in the raw source.
 */
async function getBalance() {
  const { accounts } = readRawData();
  return accounts.reduce((sum, acc) => sum + acc.balance, 0);
}

/**
 * Returns a lightweight summary object directly from the raw source
 * (used mainly for the "Load Demo Bank Data" preview before import).
 */
async function getDashboardSummary() {
  const { accounts, transactions } = readRawData();
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    totalBalance,
    totalIncome: income,
    totalExpense: expense,
    accountCount: accounts.length,
    transactionCount: transactions.length,
  };
}

/**
 * Returns the raw demo dataset (accounts + transactions) so the caller
 * (bankController) can persist it into MongoDB. This function is the
 * bridge between "external data source" and "our own database" and is
 * the one that will change the least when moving to TrueLayer — it
 * will simply pull live data instead of reading a file.
 */
async function importDemoData() {
  const { accounts, transactions } = readRawData();
  return { accounts, transactions };
}

module.exports = {
  getAccounts,
  getTransactions,
  getBalance,
  getDashboardSummary,
  importDemoData,
};
