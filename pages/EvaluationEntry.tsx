import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Button, Card, Input, Select } from '../components/UIComponents';
import { TRANSLATIONS } from '../constants';
import { Save, AlertCircle, CheckCircle2 } from 'lucide-react';

export const EvaluationEntry: React.FC = () => {
  const { state, addEvaluation, language } = useApp();
  const t = TRANSLATIONS[language];
  
  const [selectedEmp, setSelectedEmp] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const activeEmployees = state.employees.filter(e => e.isActive);
  const activeCriteria = state.criteria.filter(c => c.isActive);

  // Initialize scores
  useEffect(() => {
    const initialScores: Record<string, number> = {};
    activeCriteria.forEach(c => initialScores[c.id] = 5); // Default middle score
    setScores(initialScores);
  }, [state.criteria]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Check duplication
    const exists = state.evaluations.some(ev => ev.employeeId === selectedEmp && ev.date === date);
    if (exists) {
        setError(t.evalExists);
        return;
    }

    if (!selectedEmp) {
        setError('Please select an employee.');
        return;
    }

    addEvaluation({
        employeeId: selectedEmp,
        date,
        scores,
        notes
    });

    setSubmitted(true);
    setTimeout(() => {
        setSubmitted(false);
        setSelectedEmp('');
        setNotes('');
    }, 3000);
  };

  const handleScoreChange = (critId: string, val: number) => {
      setScores(prev => ({...prev, [critId]: val}));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.evaluate}</h1>

      {submitted ? (
        <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 flex flex-col items-center justify-center py-12 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
            <h2 className="text-xl font-bold text-green-700 dark:text-green-300">Evaluation Submitted!</h2>
            <p className="text-green-600 dark:text-green-400">The record has been saved successfully.</p>
            <Button className="mt-6" onClick={() => setSubmitted(false)}>Evaluate Another</Button>
        </Card>
      ) : (
        <form onSubmit={handleSubmit}>
            <Card className="space-y-6 p-6">
                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg flex items-center gap-2 text-sm">
                        <AlertCircle className="w-4 h-4" /> {error}
                    </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Select 
                        label={t.selectEmployee}
                        options={[{value: '', label: 'Select...'}, ...activeEmployees.map(e => ({ value: e.id, label: e.name }))]}
                        value={selectedEmp}
                        onChange={e => setSelectedEmp(e.target.value)}
                        required
                    />
                    <Input 
                        type="date" 
                        label={t.date} 
                        value={date} 
                        onChange={e => setDate(e.target.value)}
                        required 
                    />
                </div>

                <div className="border-t border-slate-100 dark:border-slate-700 pt-6">
                    <h3 className="font-semibold text-lg mb-4 text-slate-900 dark:text-white">{t.criteria}</h3>
                    <div className="space-y-6">
                        {activeCriteria.map(crit => (
                            <div key={crit.id} className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg">
                                <div className="flex justify-between items-center mb-2">
                                    <div>
                                        <span className="font-medium text-slate-900 dark:text-white">
                                            {language === 'ar' ? crit.nameAr : crit.name}
                                        </span>
                                        <span className="text-xs text-slate-500 ml-2">({crit.weight}%)</span>
                                        <p className="text-xs text-slate-500">{crit.description}</p>
                                    </div>
                                    <div className="text-xl font-bold text-primary-600">{scores[crit.id] || 0}</div>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="10" 
                                    step="1"
                                    value={scores[crit.id] || 0}
                                    onChange={e => handleScoreChange(crit.id, parseInt(e.target.value))}
                                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer dark:bg-slate-700 accent-primary-600"
                                />
                                <div className="flex justify-between text-xs text-slate-400 mt-1">
                                    <span>0 (Poor)</span>
                                    <span>5 (Average)</span>
                                    <span>10 (Excellent)</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t.notes}</label>
                    <textarea 
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 text-slate-900 dark:text-slate-100 h-24"
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                    ></textarea>
                </div>

                <div className="pt-4 flex justify-end">
                    <Button type="submit" size="lg">
                        <Save className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0" /> {t.submit}
                    </Button>
                </div>
            </Card>
        </form>
      )}
    </div>
  );
};