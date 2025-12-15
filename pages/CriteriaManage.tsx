import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button, Card, Input, Modal, Badge } from '../components/UIComponents';
import { TRANSLATIONS } from '../constants';
import { Criterion } from '../types';
import { Plus, Trash2, Edit2, AlertCircle } from 'lucide-react';

export const CriteriaManage: React.FC = () => {
  const { state, addCriterion, updateCriterion, deleteCriterion, language } = useApp();
  const t = TRANSLATIONS[language];
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingCrit, setEditingCrit] = useState<Criterion | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    nameAr: '',
    description: '',
    weight: 0,
    isActive: true
  });

  const totalWeight = state.criteria.filter(c => c.isActive).reduce((sum, c) => sum + c.weight, 0);

  const handleOpenModal = (crit?: Criterion) => {
    if (crit) {
      setEditingCrit(crit);
      setFormData({
        name: crit.name,
        nameAr: crit.nameAr,
        description: crit.description,
        weight: crit.weight,
        isActive: crit.isActive
      });
    } else {
      setEditingCrit(null);
      setFormData({ name: '', nameAr: '', description: '', weight: 0, isActive: true });
    }
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCrit) {
      updateCriterion({ ...editingCrit, ...formData });
    } else {
      addCriterion(formData);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.criteria}</h1>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" /> Add Criteria
        </Button>
      </div>

      {totalWeight !== 100 && (
        <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 p-4 rounded-lg flex items-center gap-3 text-amber-800 dark:text-amber-200">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>{t.weightError} <strong>{totalWeight}%</strong></p>
        </div>
      )}

      <div className="grid gap-4">
        {state.criteria.map(crit => (
          <Card key={crit.id} className="flex flex-col md:flex-row items-center justify-between gap-4 p-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    {language === 'ar' ? crit.nameAr : crit.name}
                </h3>
                <Badge color={crit.isActive ? 'green' : 'gray'}>
                  {crit.isActive ? 'Active' : 'Inactive'}
                </Badge>
                <Badge color="blue">{crit.weight}%</Badge>
              </div>
              <p className="text-sm text-slate-500">{crit.description}</p>
            </div>
            
            <div className="flex gap-2">
               <Button size="sm" variant="secondary" onClick={() => handleOpenModal(crit)}>
                <Edit2 className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="ghost" className="text-red-500 hover:bg-red-50" onClick={() => deleteCriterion(crit.id)}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title="Criterion Details">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="Name (English)" 
            value={formData.name} 
            onChange={e => setFormData({...formData, name: e.target.value})} 
            required 
          />
          <Input 
            label="Name (Arabic)" 
            value={formData.nameAr} 
            onChange={e => setFormData({...formData, nameAr: e.target.value})} 
            dir="rtl"
            required 
          />
          <Input 
            label="Description" 
            value={formData.description} 
            onChange={e => setFormData({...formData, description: e.target.value})} 
          />
          <div className="grid grid-cols-2 gap-4">
             <Input 
                label="Weight (%)" 
                type="number"
                min="0"
                max="100"
                value={formData.weight} 
                onChange={e => setFormData({...formData, weight: parseInt(e.target.value) || 0})} 
                required 
            />
            <div className="flex items-center pt-6">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={formData.isActive}
                        onChange={e => setFormData({...formData, isActive: e.target.checked})}
                        className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Active Status</span>
                </label>
            </div>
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