import React from 'react';
import { 
  Calculator, 
  Users, 
  Layers, 
  FolderKanban, 
  History, 
  LayoutDashboard,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export type TabType = 'dashboard' | 'quotes' | 'customers' | 'products' | 'projects' | 'audit';

interface NavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  pendingQuotesCount?: number;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange, pendingQuotesCount = 0 }) => {
  const tabs = [
    { id: 'dashboard' as TabType, label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'quotes' as TabType, label: 'Calculadora & Orçamentos', icon: Calculator, badge: pendingQuotesCount > 0 ? pendingQuotesCount : undefined },
    { id: 'customers' as TabType, label: 'Clientes', icon: Users },
    { id: 'products' as TabType, label: 'Catálogo Acrílicos', icon: Layers },
    { id: 'projects' as TabType, label: 'Projetos', icon: FolderKanban },
    { id: 'audit' as TabType, label: 'Decisões & IA', icon: History },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-lg tracking-tight">Precificação Acrílicos</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-800">
                  IA & Decisão
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">Motor de precificação preditiva com controle humano</p>
            </div>
          </div>

          {/* User Profile Badge */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-100/80 px-3 py-1.5 rounded-full border border-slate-200 text-xs">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-medium text-slate-700">Proprietário (Admin)</span>
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600 ml-0.5" />
            </div>
          </div>
        </div>

        {/* Navigation Bar Tabs */}
        <nav className="flex space-x-1 sm:space-x-4 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 py-2.5 px-3.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                  isActive
                    ? 'border-blue-600 text-blue-600 bg-blue-50/50 rounded-t-lg'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="ml-1 px-1.5 py-0.5 text-xs font-bold rounded-full bg-amber-500 text-white">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
