"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/lib/utils";
import { Transaction } from "@/types";
import { Line, Bar, Pie, Doughnut, defaultOptions, pieOptions } from "@/components/Charts";
import { format, subMonths, startOfMonth, endOfMonth, eachMonthOfInterval, subDays } from "date-fns";

export default function Reports() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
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

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full min-h-[400px]">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  // --- Data Processing ---
  const expenses = transactions.filter(t => t.type === "expense");
  const income = transactions.filter(t => t.type === "income");

  // 1. Expenses by Category (All time)
  const categoryExpenses = expenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const pieChartData = {
    labels: Object.keys(categoryExpenses),
    datasets: [{
      data: Object.values(categoryExpenses),
      backgroundColor: ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4'],
      borderWidth: 0,
    }]
  };

  // 2. Monthly Income vs Expenses (Last 6 Months)
  const last6Months = eachMonthOfInterval({
    start: subMonths(new Date(), 5),
    end: new Date()
  }).map(d => format(d, 'MMM yyyy'));

  const monthlyIncome = last6Months.map(monthStr => {
    return income
      .filter(t => format(new Date(t.date), 'MMM yyyy') === monthStr)
      .reduce((sum, t) => sum + t.amount, 0);
  });

  const monthlyExpenses = last6Months.map(monthStr => {
    return expenses
      .filter(t => format(new Date(t.date), 'MMM yyyy') === monthStr)
      .reduce((sum, t) => sum + t.amount, 0);
  });

  const barChartData = {
    labels: last6Months,
    datasets: [
      {
        label: "Income",
        data: monthlyIncome,
        backgroundColor: "rgba(34, 197, 94, 0.8)",
        borderRadius: 4,
      },
      {
        label: "Expenses",
        data: monthlyExpenses,
        backgroundColor: "rgba(239, 68, 68, 0.8)",
        borderRadius: 4,
      }
    ]
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Financial Reports</h1>
          <p className="text-slate-500 dark:text-slate-400">Deep dive into your financial habits.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Comparison */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Income vs Expenses (6 Months)</h3>
            <div className="h-80">
              <Bar 
                data={barChartData} 
                options={{
                  ...defaultOptions,
                  scales: {
                    ...defaultOptions.scales,
                    x: { ...defaultOptions.scales?.x, stacked: false },
                    y: { ...defaultOptions.scales?.y, stacked: false }
                  }
                }} 
              />
            </div>
          </div>

          {/* Expense Breakdown */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Expense Breakdown</h3>
            <div className="h-80 flex items-center justify-center">
              {Object.keys(categoryExpenses).length > 0 ? (
                <Pie data={pieChartData} options={pieOptions} />
              ) : (
                <p className="text-slate-500">No data available.</p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(categoryExpenses)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3)
            .map(([category, amount], idx) => (
              <div key={category} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">Top Expense #{idx + 1}</p>
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white">{category}</h4>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(amount)}</p>
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </DashboardLayout>
  );
}
