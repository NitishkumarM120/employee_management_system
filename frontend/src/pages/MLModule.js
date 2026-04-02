import React, { useState, useEffect } from 'react';
import { mlAPI } from '../services/api';
import { ToastContainer, toast } from 'react-toastify';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis 
} from 'recharts';
import { 
  Brain, Activity, Cpu, Zap, CheckCircle, AlertCircle, 
  TrendingUp, BarChart2, Info, Loader2
} from 'lucide-react';

const MLModule = () => {
  const [status, setStatus] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [training, setTraining] = useState(false);

  useEffect(() => {
    fetchStatus();
    fetchComparison();
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await mlAPI.getStatus();
      setStatus(res.data);
    } catch (error) {
      setStatus({ status: 'unavailable', message: 'ML service not running' });
    }
  };

  const fetchComparison = async () => {
    try {
      const res = await mlAPI.compare();
      setComparison(res.data);
    } catch (error) {
      // Comparison not available
    }
  };

  const handleTrain = async () => {
    setTraining(true);
    try {
      const res = await mlAPI.train();
      toast.success('Training completed successfully!');
      setComparison(res.data);
    } catch (error) {
      toast.error('Training failed. ML service may be unavailable.');
    } finally {
      setTraining(false);
    }
  };

  const handleCompare = async () => {
    setLoading(true);
    try {
      const res = await mlAPI.compare();
      setComparison(res.data);
      toast.success('Comparison completed!');
    } catch (error) {
      toast.error('Comparison failed. ML service may be unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const algorithms = [
    { name: 'Logistic Regression', icon: '📊', description: 'Linear model for classification' },
    { name: 'K-Nearest Neighbors', icon: '🎯', description: 'Instance-based learning' },
    { name: 'Decision Tree', icon: '🌳', description: 'Tree-structured classifier' },
    { name: 'Random Forest', icon: '🌲', description: 'Ensemble of decision trees' },
    { name: 'Support Vector Machine', icon: '⚡', description: 'Maximum margin classifier' },
  ];

  const features = [
    'Experience (years)',
    'Salary',
    'Department',
    'Attendance (%)',
    'Task Completion Rate (%)',
    'Overtime (hours)',
    'Previous Rating (1-5)'
  ];

  const categories = [
    { name: 'High Performer', color: 'bg-green-500', description: 'Employees with excellent overall performance metrics' },
    { name: 'Medium Performer', color: 'bg-yellow-500', description: 'Employees with average or moderate performance' },
    { name: 'Low Performer', color: 'bg-red-500', description: 'Employees requiring improvement or attention' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">ML Module</h1>
          <p className="text-gray-500 dark:text-gray-400">Machine learning for employee performance prediction</p>
        </div>
      </div>

      {/* Status Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              status?.status === 'available' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'
            }`}>
              <Brain className={status?.status === 'available' ? 'text-green-600' : 'text-red-600'} size={24} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">ML Service Status</h3>
              <p className={`text-sm ${status?.status === 'available' ? 'text-green-600' : 'text-red-600'}`}>
                {status?.status === 'available' ? 'Active and Running' : 'Inactive'}
              </p>
            </div>
          </div>
          {status?.bestModel && (
            <div className="text-right">
              <p className="text-sm text-gray-500">Best Model</p>
              <p className="text-lg font-semibold text-indigo-600">{status.bestModel}</p>
            </div>
          )}
        </div>
      </div>

      {/* Algorithms */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Cpu className="text-indigo-600" size={20} />
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Algorithms Used</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {algorithms.map((algo, index) => (
            <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-center hover:shadow-md transition-shadow">
              <div className="text-3xl mb-2">{algo.icon}</div>
              <h4 className="font-medium text-gray-800 dark:text-white text-sm">{algo.name}</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{algo.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={handleTrain}
          disabled={training || status?.status !== 'available'}
          className="flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {training ? (
            <>
              <Loader2 className="animate-spin" size={24} />
              Training Models...
            </>
          ) : (
            <>
              <Activity size={24} />
              Train Models
            </>
          )}
        </button>
        
        <button
          onClick={handleCompare}
          disabled={loading || status?.status !== 'available'}
          className="flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={24} />
              Comparing...
            </>
          ) : (
            <>
              <BarChart2 size={24} />
              Compare Algorithms
            </>
          )}
        </button>
      </div>

      {/* Comparison Results */}
      {comparison?.results?.length > 0 && (
        <div className="space-y-6">
          {/* Best Model */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl border border-indigo-200 dark:border-indigo-800 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center">
                <TrendingUp className="text-indigo-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-indigo-600 dark:text-indigo-400">Best Performing Model</p>
                <h3 className="text-2xl font-bold text-indigo-800 dark:text-indigo-300">
                  {comparison.bestModel}
                </h3>
              </div>
              <div className="ml-auto text-right">
                <p className="text-sm text-gray-500">Accuracy</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {(comparison.results.find(r => r.algorithm === comparison.bestModel)?.accuracy * 100).toFixed(2)}%
                </p>
              </div>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Algorithm Comparison</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={comparison.results}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="algorithm" stroke="#9ca3af" fontSize={12} />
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
                <Bar dataKey="precision" name="Precision" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="recall" name="Recall" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="f1Score" name="F1 Score" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Algorithm</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Accuracy</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Precision</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Recall</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">F1 Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {comparison.results.map((result, index) => (
                    <tr key={index} className={result.algorithm === comparison.bestModel ? 'bg-indigo-50 dark:bg-indigo-900/20' : ''}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {result.algorithm === comparison.bestModel && (
                            <CheckCircle className="text-green-500" size={16} />
                          )}
                          <span className="font-medium text-gray-800 dark:text-white">{result.algorithm}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                        {(result.accuracy * 100).toFixed(2)}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                        {(result.precision * 100).toFixed(2)}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                        {(result.recall * 100).toFixed(2)}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                        {(result.f1Score * 100).toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* No Data */}
      {(!comparison?.results?.length > 0) && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-gray-400" size={32} />
          </div>
          <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-2">No comparison data available</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">Click "Train Models" or "Compare Algorithms" to generate results</p>
        </div>
      )}

      {/* Features */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Info className="text-indigo-600" size={20} />
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Features Used for Prediction</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {features.map((feature, index) => (
            <span key={index} className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm">
              {feature}
            </span>
          ))}
        </div>
      </div>

      {/* Performance Categories */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="text-indigo-600" size={20} />
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Performance Categories</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.map((cat, index) => (
            <div key={index} className="p-4 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-3 h-3 rounded-full ${cat.color}`}></div>
                <h4 className="font-medium text-gray-800 dark:text-white">{cat.name}</h4>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">{cat.description}</p>
            </div>
          ))}
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};

export default MLModule;
