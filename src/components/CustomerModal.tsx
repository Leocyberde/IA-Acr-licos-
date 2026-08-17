import React, { useState, useEffect } from 'react';
import { Customer } from '../types';
import { toast } from 'sonner';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerToEdit?: Customer | null;
  onCustomerSaved: (customer: Customer) => void;
}

export const CustomerModal: React.FC<CustomerModalProps> = ({
  isOpen,
  onClose,
  customerToEdit,
  onCustomerSaved,
}) => {
  const [legalName, setLegalName] = useState('');
  const [tradeName, setTradeName] = useState('');
  const [taxId, setTaxId] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (customerToEdit) {
      setLegalName(customerToEdit.legal_name || '');
      setTradeName(customerToEdit.trade_name || '');
      setTaxId(customerToEdit.tax_id || '');
      setEmail(customerToEdit.email || '');
      setPhone(customerToEdit.phone || '');
      setNotes(customerToEdit.commercial_notes || '');
    } else {
      setLegalName('');
      setTradeName('');
      setTaxId('');
      setEmail('');
      setPhone('');
      setNotes('');
    }
  }, [customerToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!legalName.trim()) {
      toast.error('Razão social é obrigatória');
      return;
    }

    setIsSubmitting(true);
    try {
      const url = customerToEdit ? `/api/customers/${customerToEdit.id}` : '/api/customers';
      const method = customerToEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          legal_name: legalName.trim(),
          trade_name: tradeName.trim() || null,
          tax_id: taxId.trim() || null,
          email: email.trim() || null,
          phone: phone.trim() || null,
          commercial_notes: notes.trim() || null,
        }),
      });

      if (!res.ok) throw new Error('Falha ao salvar cliente');
      const saved = await res.json();
      onCustomerSaved(saved);
      toast.success(customerToEdit ? 'Cliente atualizado com sucesso!' : 'Cliente cadastrado com sucesso!');
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao salvar cliente');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-lg font-bold text-slate-900">
            {customerToEdit ? 'Editar Cliente' : 'Novo Cadastro de Cliente'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold p-1">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Razão Social *</label>
            <input
              type="text"
              required
              placeholder="Ex: Acrílicos Brasil Indústria e Comércio Ltda"
              value={legalName}
              onChange={(e) => setLegalName(e.target.value)}
              className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nome Fantasia</label>
              <input
                type="text"
                placeholder="Ex: Brasil Acrílicos"
                value={tradeName}
                onChange={(e) => setTradeName(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">CNPJ / CPF</label>
              <input
                type="text"
                placeholder="00.000.000/0001-00"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">E-mail Comercial</label>
              <input
                type="email"
                placeholder="compras@cliente.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Telefone / WhatsApp</label>
              <input
                type="text"
                placeholder="(11) 98765-4321"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notas Comerciais</label>
            <textarea
              rows={2}
              placeholder="Exigências técnicas, histórico de acabamento ou condições de pagamento..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              {isSubmitting ? 'Salvando...' : 'Salvar Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
