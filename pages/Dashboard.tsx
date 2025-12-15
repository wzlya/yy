import React from 'react';
import { useApp } from '../context/AppContext';
import { Card, Badge } from '../components/UIComponents';
import { TRANSLATIONS } from '../constants';
import { Users, FileText, Activity, TrendingUp } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { state, language } = useApp();
  const t = TRANSLATIONS[language];

  // Calculations
  const activeEmployees = state.employees.filter(e => e.isActive).length;
  const totalEvaluations = state.evaluations.length;
  
  // Calculate average score
  const avgScore = totalEvaluations > 0 
    ? (state.evaluations.reduce((sum, e) => sum + e.totalScore, 0) / totalEvaluations).toFixed(1)
    : '0.0';

  // Get recent evals
  const recentEvals = [...state.evaluations]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5);

  // Chart data: Last 7 days avg score
  const today = new Date();
  const last7Days = Array.from({length: 7}, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
  });

  const chartData = last7Days.map(date => {
      const dayEvals = state.evaluations.filter(e => e.date === date);
      const avg = dayEvals.length > 0 
          ? dayEvals.reduce((s, e) => s + e.totalScore, 0) / dayEvals.length 
          : 0;
      return {
          date: new Date(date).toLocaleDateString(language, { weekday: 'short' }),
          score: parseFloat(avg.toFixed(1))
      };
  });

  const StatCard = ({ title, value, icon, color }: any) => (
    <Card className="flex items-center gap-4">
      <div className={`p-3 rounded-full ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{value}</h3>
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.dashboard}</h1>
        <p className="text-slate-500">{new Date().toLocaleDateString(language, { dateStyle: 'full' })}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title={t.employees} 
          value={activeEmployees} 
          icon={<Users className="w-6 h-6 text-blue-600" />} 
          color="bg-blue-100 dark:bg-blue-900/30"
        />
        <StatCard 
          title={t.totalEvals} 
          value={totalEvaluations} 
          icon={<FileText className="w-6 h-6 text-green-600" />} 
          color="bg-green-100 dark:bg-green-900/30"
        />
        <StatCard 
          title={t.avgPerformance} 
          value={`${avgScore}%`} 
          icon={<Activity className="w-6 h-6 text-purple-600" />} 
          color="bg-purple-100 dark:bg-purple-900/30"
        />
        <StatCard 
          title="Active Criteria" 
          value={state.criteria.filter(c => c.isActive).length} 
          icon={<TrendingUp className="w-6 h-6 text-orange-600" />} 
          color="bg-orange-100 dark:bg-orange-900/30"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="lg:col-span-2">
            <h3 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white">Performance Trend (Last 7 Days)</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="date" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" domain={[0, 100]} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                        />
                        <Bar dataKey="score" fill="#0ea5e9" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </Card>

        {/* Recent Activity */}
        <Card>
            <h3 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white">{t.recentActivity}</h3>
            <div className="space-y-4">
                {recentEvals.length === 0 && <p className="text-slate-500">No evaluations yet.</p>}
                {recentEvals.map(ev => {
                    const emp = state.employees.find(e => e.id === ev.employeeId);
                    return (
                        <div key={ev.id} className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                                {emp?.name.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{emp?.name}</p>
                                <p className="text-xs text-slate-500">{ev.date}</p>
                            </div>
                            <Badge color={ev.totalScore >= 80 ? 'green' : ev.totalScore >= 60 ? 'blue' : 'red'}>
                                {ev.totalScore}
                            </Badge>
                        </div>
                    );
                })}
            </div>
        </Card>
      </div>
    </div>
  );
};