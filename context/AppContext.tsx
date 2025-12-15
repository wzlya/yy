import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState, Criterion, Employee, Evaluation, Language, Theme } from '../types';
import { INITIAL_CRITERIA, INITIAL_EMPLOYEES, MOCK_EVALUATIONS } from '../constants';

interface AppContextType {
  state: AppState;
  language: Language;
  theme: Theme;
  toggleLanguage: () => void;
  toggleTheme: () => void;
  addEmployee: (emp: Omit<Employee, 'id'>) => void;
  updateEmployee: (emp: Employee) => void;
  toggleEmployeeStatus: (id: string) => void; // Soft delete/restore
  addCriterion: (crit: Omit<Criterion, 'id'>) => void;
  updateCriterion: (crit: Criterion) => void;
  deleteCriterion: (id: string) => void;
  addEvaluation: (evalData: Omit<Evaluation, 'id' | 'totalScore' | 'timestamp'>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // --- State Initialization ---
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('light');
  
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('evalProState');
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      employees: INITIAL_EMPLOYEES,
      criteria: INITIAL_CRITERIA,
      evaluations: MOCK_EVALUATIONS,
    };
  });

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('evalProState', JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  // --- Actions ---

  const toggleLanguage = () => setLanguage(prev => prev === 'en' ? 'ar' : 'en');
  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const addEmployee = (empData: Omit<Employee, 'id'>) => {
    const newEmp: Employee = { ...empData, id: Date.now().toString() };
    setState(prev => ({ ...prev, employees: [...prev.employees, newEmp] }));
  };

  const updateEmployee = (emp: Employee) => {
    setState(prev => ({
      ...prev,
      employees: prev.employees.map(e => e.id === emp.id ? emp : e)
    }));
  };

  const toggleEmployeeStatus = (id: string) => {
    setState(prev => ({
      ...prev,
      employees: prev.employees.map(e => e.id === id ? { ...e, isActive: !e.isActive } : e)
    }));
  };

  const addCriterion = (critData: Omit<Criterion, 'id'>) => {
    const newCrit: Criterion = { ...critData, id: `c-${Date.now()}` };
    setState(prev => ({ ...prev, criteria: [...prev.criteria, newCrit] }));
  };

  const updateCriterion = (crit: Criterion) => {
    setState(prev => ({
      ...prev,
      criteria: prev.criteria.map(c => c.id === crit.id ? crit : c)
    }));
  };

  const deleteCriterion = (id: string) => {
    // Soft delete not requested for criteria, but safe to just remove if no historical impact? 
    // Requirement says "Adjust weights without breaking historical".
    // We will hard delete from list, but historical evaluations store the snapshot of scores, so it's fine.
    setState(prev => ({
      ...prev,
      criteria: prev.criteria.filter(c => c.id !== id)
    }));
  };

  const addEvaluation = (evalData: Omit<Evaluation, 'id' | 'totalScore' | 'timestamp'>) => {
    // Calculate total score based on weights
    let calculatedScore = 0;
    let totalWeight = 0;

    const activeCriteria = state.criteria.filter(c => c.isActive);
    
    // Create a map for quick weight lookup
    const criteriaMap = new Map<string, number>(activeCriteria.map(c => [c.id, c.weight]));

    Object.entries(evalData.scores).forEach(([critId, score]) => {
      const weight = criteriaMap.get(critId) || 0;
      const val = score as number;
      // Score is 0-10. We want percentage contribution.
      // If weight is 30%, and score is 8/10. Contribution is (8/10) * 30 = 24.
      calculatedScore += (val / 10) * weight;
      totalWeight += weight;
    });

    // Normalize if weights don't equal 100 (fallback safety)
    if (totalWeight > 0 && totalWeight !== 100) {
      calculatedScore = (calculatedScore / totalWeight) * 100;
    }

    const newEval: Evaluation = {
      ...evalData,
      id: `ev-${Date.now()}`,
      totalScore: parseFloat(calculatedScore.toFixed(1)),
      timestamp: Date.now()
    };

    setState(prev => ({ ...prev, evaluations: [...prev.evaluations, newEval] }));
  };

  return (
    <AppContext.Provider value={{
      state,
      language,
      theme,
      toggleLanguage,
      toggleTheme,
      addEmployee,
      updateEmployee,
      toggleEmployeeStatus,
      addCriterion,
      updateCriterion,
      deleteCriterion,
      addEvaluation
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};