import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button, Card, Input, Modal, Select, Badge } from '../components/UIComponents';
import { TRANSLATIONS, DEPARTMENTS, ROLES } from '../constants';
import { Employee } from '../types';
import { Plus, Search, Edit2, Archive, RotateCcw } from 'lucide-react';

export const EmployeeList: React.FC = () => {
  const { state, addEmployee, updateEmployee, toggleEmployeeStatus, language } = useApp();
  const t = TRANSLATIONS[language];
  
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('All');
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    role: ROLES[0],
    department: DEPARTMENTS[0],
    email: '',
  });

  const handleOpenModal = (emp?: Employee) => {
    if (emp) {
      setEditingEmp(emp);
      setFormData({
        name: emp.name,
        role: emp.role,
        department: emp.department,
        email: emp.email,
      });
    } else {
      setEditingEmp(null);
      setFormData({ name: '', role: ROLES[0], department: DEPARTMENTS[0], email: '' });
    }
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEmp) {
      updateEmployee({
        ...editingEmp,
        ...formData
      });
    } else {
      addEmployee({
        ...formData,
        joinedDate: new Date().toISOString().split('T')[0],
        isActive: true
      });
    }
    setModalOpen(false);
  };

  const filteredEmployees = state.employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(search.toLowerCase()) || emp.email.toLowerCase().includes(search.toLowerCase());
    const matchesDept = filterDept === 'All' || emp.department === filterDept;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.employees}</h1>
        <Button onClick={() => handleOpenModal()} icon={<Plus className="w-4 h-4 mr-2" />}>
          <Plus className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" /> {t.addEmployee}
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-400 rtl:right-3 rtl:left-auto" />
            <Input 
              placeholder={t.search} 
              className="pl-10 rtl:pr-10 rtl:pl-3"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-full sm:w-48">
            <Select 
              options={[{ value: 'All', label: 'All Departments' }, ...DEPARTMENTS.map(d => ({ value: d, label: d }))]}
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
            />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEmployees.map(emp => (
          <Card key={emp.id} className={`transition-all hover:shadow-md ${!emp.isActive ? 'opacity-70 grayscale' : ''}`}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-600 font-bold">
                  {emp.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{emp.name}</h3>
                  <p className="text-xs text-slate-500">{emp.role}</p>
                </div>
              </div>
              <Badge color={emp.isActive ? 'green' : 'gray'}>
                {emp.isActive ? t.active : t.inactive}
              </Badge>
            </div>
            
            <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400 mb-6">
              <div className="flex justify-between">
                <span>{t.dept}:</span>
                <span className="font-medium text-slate-900 dark:text-slate-200">{emp.department}</span>
              </div>
              <div className="flex justify-between">
                <span>Email:</span>
                <span className="font-medium text-slate-900 dark:text-slate-200">{emp.email}</span>
              </div>
              <div className="flex justify-between">
                <span>Joined:</span>
                <span className="font-medium text-slate-900 dark:text-slate-200">{emp.joinedDate}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t border-slate-100 dark:border-slate-700">
              <Button size="sm" variant="secondary" className="flex-1" onClick={() => handleOpenModal(emp)}>
                <Edit2 className="w-3 h-3 mr-1" /> {t.edit}
              </Button>
              <Button size="sm" variant="ghost" className="flex-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => toggleEmployeeStatus(emp.id)}>
                {emp.isActive ? (
                  <><Archive className="w-3 h-3 mr-1" /> {t.archive}</>
                ) : (
                  <><RotateCcw className="w-3 h-3 mr-1" /> {t.restore}</>
                )}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setModalOpen(false)} 
        title={editingEmp ? t.edit : t.addEmployee}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label={t.name} 
            value={formData.name} 
            onChange={e => setFormData({...formData, name: e.target.value})} 
            required 
          />
          <Input 
            label="Email" 
            type="email"
            value={formData.email} 
            onChange={e => setFormData({...formData, email: e.target.value})} 
            required 
          />
          <div className="grid grid-cols-2 gap-4">
            <Select 
              label={t.role}
              options={ROLES.map(r => ({ value: r, label: r }))}
              value={formData.role}
              onChange={e => setFormData({...formData, role: e.target.value})}
            />
            <Select 
              label={t.dept}
              options={DEPARTMENTS.map(d => ({ value: d, label: d }))}
              value={formData.department}
              onChange={e => setFormData({...formData, department: e.target.value})}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>{t.cancel}</Button>
            <Button type="submit">{t.save}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};