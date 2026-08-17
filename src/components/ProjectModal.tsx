import React, { useState, useEffect } from 'react';
import { Project, Customer, UrgencyLevel } from '../types';
import { toast } from 'sonner';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  customers: Customer[];
  projectToEdit?: Project | null;
  onProjectSaved: (project: Project) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  onClose,
  customers,
  projectToEdit,
  onProjectSaved,
}) => {
  const [customerId, setCustomerId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [requestedDeliveryOn, setRequestedDeliveryOn] = useState('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('normal');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (projectToEdit) {
      setCustomerId(projectToEdit.customer_id || '');
      setName(projectToEdit.name || '');
      setDescription(projectToEdit.description || '');
      setRequestedDeliveryOn(projectToEdit.requested_delivery_on || '');
      setUrgency(projectToEdit.urgency || 'normal');
      setDeliveryAddress(projectToEdit.delivery_address || '');
    } else {
      setCustomerId(customers[0]?.id || '');
      setName('');
      setDescription('');
      setRequestedDeliveryOn('');
      setUrgency('normal');
      setDeliveryAddress('');
    }
  }, [projectToEdit, customers, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !name.trim()) {
      toast.error('Cliente e Nome do Projeto são obrigatórios');
      return;
    }

    setIsSubmitting(true);
    try {
      const url = projectToEdit ? `/api/projects/${projectToEdit.id}` : '/api/projects';
      const method = projectToEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: customerId,
          name: name.trim(),
          description: description.trim() || null,
          requested_delivery_on: requestedDeliveryOn || null,
          urgency,
          delivery_address: deliveryAddress.trim() || null,
        }),
      });

      if (!res.ok) throw new Error('Falha ao salvar projeto');
      const saved = await res.json();
      onProjectSaved(saved);
      toast.success(projectToEdit ? 'Projeto atualizado!' : 'Projeto cadastrado!');
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao salvar projeto');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-lg font-bold text-slate-900">
            {projectToEdit ? 'Editar Projeto' : 'Novo Projeto de Produção'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold p-1">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Cliente Vinculado *</label>
            <select
              required
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white focus:ring-2 focus:ring-blue-600"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.trade_name || c.legal_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nome do Projeto / Lote *</label>
            <input
              type="text"
              required
              placeholder="Ex: Lote 500 Displays A4 + Totem Recepção"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Data Prometida de Entrega</label>
              <input
                type="date"
                value={requestedDeliveryOn}
                onChange={(e) => setRequestedDeliveryOn(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nível de Urgência</label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white focus:ring-2 focus:ring-blue-600"
              >
                <option value="low">Baixa (Sem pressa)</option>
                <option value="normal">Normal (7-10 dias)</option>
                <option value="high">Alta (3-5 dias: +18%)</option>
                <option value="urgent">Crítica (24-48h: +35%)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Endereço de Entrega</label>
            <input
              type="text"
              placeholder="Ex: Av. Paulista, 1500 - São Paulo/SP"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Descrição / Especificações</label>
            <textarea
              rows={2}
              placeholder="Ex: Exige conferência de gabarito e corte de amostra física antes do corte do lote..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md disabled:opacity-50"
            >
              {isSubmitting ? 'Salvando...' : 'Salvar Projeto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
