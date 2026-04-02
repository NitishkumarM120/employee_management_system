import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { employeeAPI, mlAPI } from '../services/api';
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  Users, DollarSign, Building2, Brain, 
  TrendingUp, TrendingDown, Minus,
  ArrowRight, Plus, Activity
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [mlStatus, setMlStatus] = useState(null);
  const [mlComparison, setMlComparison] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, statusRes] = await Promise.all([
        employeeAPI.getStats(),
        mlAPI.getStatus().catch(() => ({ data: { status: 'unavailable' } }))
      ]);
      setStats(statsRes.data);
      setMlStatus(statusRes.data);

      try {
        const compareRes = await mlAPI.compare();
        setMlComparison(compareRes.data);
      } catch (e) {
        // ML service not available
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const getPerformanceColor = (category) => {
    switch (category) {
      case 'High Performer': return '#10b981';
      case 'Medium Performer': return '#f59e0b';
      case 'Low Performer': return '#ef4444';
      default: return '#6b7280';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400">Overview of your employee management system</p>
        </div>
        <Link 
          to="/employees/add" 
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus size={20} />
          Add Employee
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Employees</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">
                {stats?.totalEmployees || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center">
              <Users className="text-indigo-600 dark:text-indigo-400" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Average Salary</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">
                ${stats?.avgSalary?.toLocaleString() || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <DollarSign className="text-green-600 dark:text-green-400" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Departments</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">
                {stats?.departmentStats?.length || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
              <Building2 className="text-purple-600 dark:text-purple-400" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">ML Status</p>
              <p className={`text-3xl font-bold mt-1 ${
                mlStatus?.status === 'available' ? 'text-green-600' : 'text-red-600'
              }`}>
                {mlStatus?.status === 'available' ? 'Active' : 'Inactive'}
              </p>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              mlStatus?.status === 'available' 
                ? 'bg-green-100 dark:bg-green-900/30' 
                : 'bg-red-100 dark:bg-red-900/30'
            }`}>
              <Brain className={mlStatus?.status === 'available' ? 'text-green-600 dark:text-green-400' : 'text-red-600'} size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Department Distribution</h3>
          {stats?.departmentStats?.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.departmentStats}
                  dataKey="count"
                  nameKey="department"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {stats.departmentStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#b5e91a', 
                    border: 'none', 
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              No department data available
            </div>
          )}
        </div>

        {/* Performance Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Performance Distribution</h3>
          {stats?.performanceStats?.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.performanceStats}
                  dataKey="count"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {stats.performanceStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getPerformanceColor(entry.category)} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#b5e91a', 
                    border: 'none', 
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              No predictions yet
            </div>
          )}
        </div>
      </div>

      {/* ML Comparison */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">ML Algorithm Comparison</h3>
          <Link to="/ml" className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
            View Details <ArrowRight size={16} />
          </Link>
        </div>
        
        {mlComparison?.results?.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mlComparison.results}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="algorithm" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1f2937', 
                  border: 'none', 
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value) => `${(value * 100).toFixed(2)}%`}
              />
              <Legend />
              <Bar dataKey="accuracy" name="Accuracy" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="f1Score" name="F1 Score" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-32 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <Activity className="mx-auto mb-2 text-gray-400" size={32} />
              <p>Run ML training to see comparisons</p>
              <Link to="/ml" className="text-indigo-600 hover:text-indigo-700 mt-2 inline-block">
                Go to ML Module
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link 
          to="/employees" 
          className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow"
        >
          <div>
            <p className="font-medium text-gray-800 dark:text-white">View Employees</p>
            <p className="text-sm text-gray-500">Browse all employees</p>
          </div>
          <Users className="text-indigo-600" size={24} />
        </Link>
        
        <Link 
          to="/employees/add" 
          className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow"
        >
          <div>
            <p className="font-medium text-gray-800 dark:text-white">Add Employee</p>
            <p className="text-sm text-gray-500">Create new record</p>
          </div>
          <Plus className="text-green-600" size={24} />
        </Link>
        
        <Link 
          to="/ml" 
          className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow"
        >
          <div>
            <p className="font-medium text-gray-800 dark:text-white">ML Module</p>
            <p className="text-sm text-gray-500">View predictions</p>
          </div>
          <Brain className="text-purple-600" size={24} />
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
