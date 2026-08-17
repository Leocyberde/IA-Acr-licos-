import React, { useState } from 'react';
import { FolderKanban, Plus, Search, Calendar, AlertCircle, MapPin } from 'lucide-react';
import { Project, Customer } from '../types';
import { formatDate } from '../lib/utils';

interface ProjectsViewProps {
  projects: Project[];
  customers: Customer[];
  onOpenProjectModal: (projectToEdit?: Project) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  customers,
  onOpenProjectModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.customer_name && p.customer_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Projetos & Lotes de Produção</h1>
          <p className="text-xs text-slate-500">Acompanhe lotes, prazos de entrega e urgências de fabricação</p>
        </div>

        <button
          id="btn-new-project"
          onClick={() => onOpenProjectModal()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-xs transition-all active:scale-98"
        >
          <Plus className="w-4 h-4" />
          Novo Projeto
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por nome do projeto ou cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-sm pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white"
          />
        </div>
      </div>

      {/* Grid of Projects */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((project) => (
          <div
            key={project.id}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-slate-900 text-base">{project.name}</h3>
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  project.urgency === 'urgent'
                    ? 'bg-rose-100 text-rose-800'
                    : project.urgency === 'high'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-700'
                }`}>
                  {project.urgency === 'urgent' ? 'Crítica' : project.urgency === 'high' ? 'Alta' : 'Normal'}
                </span>
              </div>

              <p className="text-xs text-blue-600 font-semibold mt-1">
                {project.customer_name || 'Cliente'}
              </p>

              {project.description && (
                <p className="text-xs text-slate-600 mt-2 line-clamp-2">{project.description}</p>
              )}

              <div className="mt-4 space-y-1 text-xs text-slate-500">
                {project.requested_delivery_on && (
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Entrega: <strong>{formatDate(project.requested_delivery_on)}</strong></span>
                  </div>
                )}
                {project.delivery_address && (
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{project.delivery_address}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400">Criado em {formatDate(project.created_at)}</span>
              <button
                onClick={() => onOpenProjectModal(project)}
                className="font-medium text-blue-600 hover:text-blue-700"
              >
                Editar &rarr;
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
