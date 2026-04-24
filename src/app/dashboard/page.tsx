"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight, Plus, Wallet } from "lucide-react";
import { TransactionModal } from "@/components/TransactionModal";
import { Transaction } from "@/types";
import { Line, Doughnut, defaultOptions, pieOptions } from "@/components/Charts";
import { format, subDays } from "date-fns";

export default function Dashboard() {
  const { user, userData } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    try {
      const res = await fetch("/api/transactions");
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    fetchTransactions();
  }, [user, fetchTransactions]);

  const totalIncome = transactions.filter(t => t.type === "income").reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === "expense").reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalExpense;

  // Chart Data preparation
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    return format(d, 'MMM dd');
  });

  const expenseDataByDay = last7Days.map(day => {
    return transactions
      .filter(t => t.type === "expense" && format(new Date(t.date), 'MMM dd') === day)
      .reduce((acc, t) => acc + t.amount, 0);
  });

  const incomeDataByDay = last7Days.map(day => {
    return transactions
      .filter(t => t.type === "income" && format(new Date(t.date), 'MMM dd') === day)
      .reduce((acc, t) => acc + t.amount, 0);
  });

  const lineChartData = {
    labels: last7Days,
    datasets: [
      {
        label: "Income",
        data: incomeDataByDay,
        borderColor: "rgb(34, 197, 94)",
        backgroundColor: "rgba(34, 197, 94, 0.1)",
        tension: 0.4,
        fill: true,
      },
      {
        label: "Expenses",
        data: expenseDataByDay,
        borderColor: "rgb(239, 68, 68)",
        backgroundColor: "rgba(239, 68, 68, 0.1)",
        tension: 0.4,
        fill: true,
      }
    ]
  };

  const categoryExpenses = transactions
    .filter(t => t.type === "expense")
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const pieChartData = {
    labels: Object.keys(categoryExpenses),
    datasets: [{
      data: Object.values(categoryExpenses),
      backgroundColor: [
        '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4'
      ],
      borderWidth: 0,
    }]
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard overview</h1>
            <p className="text-slate-500 dark:text-slate-400">Welcome back, here's your financial summary.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-600/20 font-medium"
          >
            <Plus className="w-5 h-5" />
            <span>Add Transaction</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
              <Wallet className="w-16 h-16 text-indigo-600" />
            </div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">Total Balance</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">{formatCurrency(balance)}</h3>
            <div className="flex items-center space-x-2 text-sm">
              <span className="text-slate-500 dark:text-slate-400">vs last month</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
              <ArrowUpRight className="w-16 h-16 text-green-500" />
            </div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">Total Income</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">{formatCurrency(totalIncome)}</h3>
            <div className="flex items-center space-x-2 text-sm bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 w-fit px-2 py-1 rounded-md font-medium">
              <ArrowUpRight className="w-4 h-4" />
              <span>Income</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
              <ArrowDownRight className="w-16 h-16 text-red-500" />
            </div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">Total Expenses</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">{formatCurrency(totalExpense)}</h3>
            <div className="flex items-center space-x-2 text-sm bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 w-fit px-2 py-1 rounded-md font-medium">
              <ArrowDownRight className="w-4 h-4" />
              <span>Expense</span>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Cash Flow (Last 7 Days)</h3>
            <div className="h-72">
              <Line data={lineChartData} options={defaultOptions} />
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Expenses by Category</h3>
            <div className="h-64 flex items-center justify-center">
              {Object.keys(categoryExpenses).length > 0 ? (
                <Doughnut data={pieChartData} options={pieOptions} />
              ) : (
                <p className="text-slate-500 text-sm">No expenses yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent Transactions</h3>
            <a href="/transactions" className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold hover:underline">View All</a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase font-semibold text-xs">
                <tr>
                  <th className="px-6 py-4">Transaction</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {transactions.slice(0, 5).map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{t.title}</div>
                      <div className="text-slate-500 text-xs mt-0.5">{t.paymentMethod}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1 rounded-full text-xs font-medium">
                        {t.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                      {format(new Date(t.date), 'MMM dd, yyyy')}
                    </td>
                    <td className={`px-6 py-4 text-right font-bold ${t.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-slate-900 dark:text-white'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                      No transactions found. Start by adding one!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      <TransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSuccess={fetchTransactions} />
    </DashboardLayout>
  );
}
