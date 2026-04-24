"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/lib/utils";
import { Transaction } from "@/types";
import { Target, AlertTriangle, CheckCircle, Edit2 } from "lucide-react";
import { startOfMonth, endOfMonth } from "date-fns";
import toast from "react-hot-toast";

export default function BudgetPlanner() {
  const { user, userData, refreshUserData } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [newBudget, setNewBudget] = useState("");
  const [newSavingsGoal, setNewSavingsGoal] = useState("");

  const fetchTransactions = useCallback(async () => {
    try {
      const res = await fetch("/api/transactions");
      if (res.ok) {
        const data = await res.json();
        const now = new Date();
        const start = startOfMonth(now).getTime();
        const end = endOfMonth(now).getTime();
        
        const currentMonthTxs = data.filter((t: Transaction) => {
          const tTime = new Date(t.date).getTime();
          return tTime >= start && tTime <= end;
        });
        setTransactions(currentMonthTxs);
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

  const handleUpdateBudget = async () => {
    if (!user) return;
    try {
      const res = await fetch("/api/user/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          monthlyBudget: parseFloat(newBudget) || userData?.monthlyBudget || 0,
          savingsGoal: parseFloat(newSavingsGoal) || userData?.savingsGoal || 0,
        }),
      });

      if (!res.ok) throw new Error("Failed to update");

      toast.success("Budget updated successfully!");
      setIsEditing(false);
      await refreshUserData();
    } catch (error) {
      toast.error("Failed to update budget");
    }
  };

  if (loading || !userData) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full min-h-[400px]">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  const currentMonthExpenses = transactions
    .filter(t => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  const budgetLimit = userData.monthlyBudget || 0;
  const savingsGoal = userData.savingsGoal || 0;
  
  const budgetPercentage = budgetLimit > 0 ? (currentMonthExpenses / budgetLimit) * 100 : 0;
  const isOverBudget = budgetPercentage > 100;
  const isNearBudget = budgetPercentage > 80 && !isOverBudget;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Budget Planner</h1>
            <p className="text-slate-500 dark:text-slate-400">Track your monthly spending limits.</p>
          </div>
          {!isEditing && (
            <button 
              onClick={() => {
                setNewBudget(userData.monthlyBudget?.toString() || "");
                setNewSavingsGoal(userData.savingsGoal?.toString() || "");
                setIsEditing(true);
              }}
              className="flex items-center space-x-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-xl transition-all font-medium shadow-sm"
            >
              <Edit2 className="w-4 h-4" />
              <span>Edit Goals</span>
            </button>
          )}
        </div>

        {isEditing && (
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-indigo-200 dark:border-indigo-900 shadow-sm animate-in fade-in zoom-in-95">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Update Financial Goals</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Monthly Budget</label>
                <input
                  type="number"
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none dark:text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Savings Goal</label>
                <input
                  type="number"
                  value={newSavingsGoal}
                  onChange={(e) => setNewSavingsGoal(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none dark:text-white"
                />
              </div>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={handleUpdateBudget}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl transition-all font-medium"
              >
                Save Changes
              </button>
              <button 
                onClick={() => setIsEditing(false)}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-6 py-2.5 rounded-xl transition-all font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Budget Progress */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-start justify-between mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Target className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Monthly Budget</h3>
              </div>
              <p className="text-slate-500 dark:text-slate-400">Current Month</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {formatCurrency(currentMonthExpenses)}
              </p>
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                of {formatCurrency(budgetLimit)}
              </p>
            </div>
          </div>

          <div className="relative w-full h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
            <div 
              className={`absolute top-0 left-0 h-full transition-all duration-1000 ease-out rounded-full ${
                isOverBudget ? 'bg-red-500' : isNearBudget ? 'bg-yellow-500' : 'bg-indigo-600'
              }`}
              style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
            />
          </div>

          <div className="flex justify-between items-center text-sm font-medium">
            <span className={`${isOverBudget ? 'text-red-500' : isNearBudget ? 'text-yellow-500' : 'text-slate-500'}`}>
              {budgetPercentage.toFixed(1)}% Used
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {budgetLimit - currentMonthExpenses > 0 
                ? `${formatCurrency(budgetLimit - currentMonthExpenses)} remaining`
                : `${formatCurrency(Math.abs(budgetLimit - currentMonthExpenses))} over budget`}
            </span>
          </div>

          {isOverBudget && (
            <div className="mt-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-2xl p-4 flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-red-800 dark:text-red-400 font-bold">Over Budget Alert</h4>
                <p className="text-red-600 dark:text-red-500/80 text-sm mt-1">
                  You have exceeded your monthly budget. Consider reviewing your expenses to cut back on non-essentials.
                </p>
              </div>
            </div>
          )}
          
          {!isOverBudget && !isNearBudget && budgetPercentage > 0 && (
            <div className="mt-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/50 rounded-2xl p-4 flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-green-800 dark:text-green-400 font-bold">On Track</h4>
                <p className="text-green-600 dark:text-green-500/80 text-sm mt-1">
                  You are spending within your limits. Keep up the good work!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
