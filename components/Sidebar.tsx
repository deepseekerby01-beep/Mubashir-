
import React from 'react';
import { MedicalSubject } from '../types';
import { 
  Dna, 
  Activity, 
  Stethoscope, 
  Baby, 
  Microscope, 
  Bone,
  Gem
} from 'lucide-react';

interface SidebarProps {
  currentSubject: MedicalSubject;
  onSubjectChange: (subject: MedicalSubject) => void;
}

const subjects = [
  { id: MedicalSubject.ANATOMY, icon: Bone, color: 'text-rose-500' },
  { id: MedicalSubject.PHYSIOLOGY, icon: Activity, color: 'text-blue-500' },
  { id: MedicalSubject.BIOCHEMISTRY, icon: Dna, color: 'text-indigo-500' },
  { id: MedicalSubject.EMBRYOLOGY, icon: Baby, color: 'text-orange-500' },
  { id: MedicalSubject.PATHOLOGY, icon: Stethoscope, color: 'text-emerald-500' },
  { id: MedicalSubject.MICROBIOLOGY, icon: Microscope, color: 'text-purple-500' },
];

const Sidebar: React.FC<SidebarProps> = ({ currentSubject, onSubjectChange }) => {
  return (
    <div className="w-20 md:w-64 border-r border-slate-100 h-full bg-white flex flex-col">
      <div className="p-6 border-b border-slate-50 flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shrink-0">
          <Gem className="text-white" size={20} />
        </div>
        <div className="hidden md:block">
          <h1 className="text-sm font-black text-slate-900 uppercase tracking-tighter">MedVisual Lab</h1>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Digital Cadaver</p>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <div className="hidden md:block text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-4 px-2">Disciplines</div>
        {subjects.map(({ id, icon: Icon, color }) => (
          <button
            key={id}
            onClick={() => onSubjectChange(id)}
            className={`w-full flex items-center justify-center md:justify-start gap-3 px-3 py-3 rounded-xl transition-all ${
              currentSubject === id 
                ? 'bg-slate-50 text-slate-900' 
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50/50'
            }`}
          >
            <Icon size={20} className={currentSubject === id ? color : 'text-slate-300'} />
            <span className="hidden md:block text-xs font-bold tracking-tight">{id}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-50 flex items-center justify-center md:justify-start gap-3">
        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
            <span className="text-[10px] font-bold text-slate-400">MB</span>
        </div>
        <div className="hidden md:block">
            <p className="text-[10px] font-bold text-slate-900 leading-none">MBBS Student</p>
            <p className="text-[9px] text-slate-400">Clinical Phase</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
