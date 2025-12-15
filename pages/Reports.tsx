import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Button, Card, Select, Input } from '../components/UIComponents';
import { TRANSLATIONS } from '../constants';
import { Download, Filter } from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const Reports: React.FC = () => {
  const { state, language } = useApp();
  const t = TRANSLATIONS[language];
  
  const [filterEmp, setFilterEmp] = useState('All');
  const [startDate, setStartDate] = useState(
    new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  // --- Data Processing ---
  const filteredData = useMemo(() => {
    return state.evaluations.filter(ev => {
        const matchesEmp = filterEmp === 'All' || ev.employeeId === filterEmp;
        const matchesDate = ev.date >= startDate && ev.date <= endDate;
        return matchesEmp && matchesDate;
    }).sort((a, b) => a.date.localeCompare(b.date));
  }, [state.evaluations, filterEmp, startDate, endDate]);

  const avgScore = filteredData.length > 0 
    ? (filteredData.reduce((acc, curr) => acc + curr.totalScore, 0) / filteredData.length).toFixed(1) 
    : 0;

  // Chart 1: Trend over time
  const lineChartData = filteredData.map(ev => ({
      date: ev.date,
      score: ev.totalScore,
      name: state.employees.find(e => e.id === ev.employeeId)?.name || 'Unknown'
  }));

  // Chart 2: Radar (Average by criteria)
  // Need to aggregate scores per criterion
  const criteriaStats: Record<string, { sum: number, count: number }> = {};
  filteredData.forEach(ev => {
      Object.entries(ev.scores).forEach(([critId, score]) => {
          if (!criteriaStats[critId]) criteriaStats[critId] = { sum: 0, count: 0 };
          criteriaStats[critId].sum += (score as number);
          criteriaStats[critId].count += 1;
      });
  });

  const radarData = Object.entries(criteriaStats).map(([critId, stats]) => {
      const crit = state.criteria.find(c => c.id === critId);
      return {
          subject: language === 'ar' ? crit?.nameAr : crit?.name,
          A: parseFloat((stats.sum / stats.count).toFixed(1)),
          fullMark: 10
      };
  });

  // --- PDF Export ---
  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Performance Report', 14, 22);
    
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);
    doc.text(`Period: ${startDate} to ${endDate}`, 14, 36);
    if(filterEmp !== 'All') {
        const empName = state.employees.find(e => e.id === filterEmp)?.name;
        doc.text(`Employee: ${empName}`, 14, 42);
    }

    doc.setFontSize(14);
    doc.text(`Average Score: ${avgScore}`, 14, 55);

    const tableBody = filteredData.map(ev => [
        ev.date,
        state.employees.find(e => e.id === ev.employeeId)?.name || 'Unknown',
        ev.totalScore,
        ev.notes || '-'
    ]);

    autoTable(doc, {
        head: [['Date', 'Employee', 'Score', 'Notes']],
        body: tableBody,
        startY: 60,
    });

    doc.save('performance-report.pdf');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.reports}</h1>
        <Button onClick={handleExportPDF} icon={<Download className="w-4 h-4 mr-2" />}>
           <Download className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" /> {t.exportPdf}
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
                <Select 
                    label={t.employees}
                    options={[{value: 'All', label: 'All Employees'}, ...state.employees.map(e => ({ value: e.id, label: e.name }))]}
                    value={filterEmp}
                    onChange={e => setFilterEmp(e.target.value)}
                />
            </div>
            <div className="flex-1 w-full">
                <Input label={t.startDate} type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div className="flex-1 w-full">
                <Input label={t.endDate} type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="col-span-1 lg:col-span-2 min-h-[400px]">
             <h3 className="font-semibold text-lg mb-6 text-slate-900 dark:text-white">Performance Trend</h3>
             <ResponsiveContainer width="100%" height={300}>
                <LineChart data={lineChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" stroke="#94a3b8" />
                    <YAxis domain={[0, 100]} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ borderRadius: '8px' }} />
                    <Legend />
                    <Line type="monotone" dataKey="score" stroke="#0ea5e9" strokeWidth={2} activeDot={{ r: 8 }} />
                </LineChart>
             </ResponsiveContainer>
          </Card>

          <Card className="min-h-[400px]">
             <h3 className="font-semibold text-lg mb-6 text-slate-900 dark:text-white">Criteria Breakdown (Avg)</h3>
             {radarData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 10]} />
                        <Radar name="Avg Score" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                        <Tooltip />
                    </RadarChart>
                </ResponsiveContainer>
             ) : (
                 <div className="flex items-center justify-center h-64 text-slate-400">
                     No data to display
                 </div>
             )}
          </Card>
      </div>

      <Card>
          <h3 className="font-semibold text-lg mb-4 text-slate-900 dark:text-white">Detailed Logs</h3>
          <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-medium">
                      <tr>
                          <th className="p-4">{t.date}</th>
                          <th className="p-4">{t.employees}</th>
                          <th className="p-4">{t.score}</th>
                          <th className="p-4">{t.notes}</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredData.length === 0 && (
                          <tr><td colSpan={4} className="p-4 text-center text-slate-500">No records found.</td></tr>
                      )}
                      {filteredData.map(ev => (
                          <tr key={ev.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                              <td className="p-4 text-slate-900 dark:text-slate-200">{ev.date}</td>
                              <td className="p-4 text-slate-900 dark:text-slate-200">
                                  {state.employees.find(e => e.id === ev.employeeId)?.name}
                              </td>
                              <td className="p-4">
                                  <span className={`font-bold ${ev.totalScore >= 80 ? 'text-green-600' : ev.totalScore >= 60 ? 'text-blue-600' : 'text-red-600'}`}>
                                      {ev.totalScore}
                                  </span>
                              </td>
                              <td className="p-4 text-slate-500 truncate max-w-xs">{ev.notes || '-'}</td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      </Card>
    </div>
  );
};