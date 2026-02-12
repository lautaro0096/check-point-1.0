import React from 'react';

interface InfoCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  subValue?: string;
  highlight?: boolean;
}

export const InfoCard: React.FC<InfoCardProps> = ({ label, value, icon, subValue, highlight }) => {
  return (
    <div className={`p-4 rounded-xl border ${highlight ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'} shadow-sm`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-slate-500 text-sm font-semibold uppercase tracking-wider">{label}</span>
        {icon && <div className="text-slate-400">{icon}</div>}
      </div>
      <div className="text-3xl font-black text-slate-900">
        {value}
      </div>
      {subValue && (
        <div className="text-sm text-slate-500 mt-1 font-medium">
          {subValue}
        </div>
      )}
    </div>
  );
};