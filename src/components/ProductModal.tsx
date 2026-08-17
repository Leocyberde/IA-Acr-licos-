import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { toast } from 'sonner';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
  onProductSaved: (product: Product) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  onProductSaved,
}) => {
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [defaultMaterial, setDefaultMaterial] = useState('Acrílico Cristal Cast');
  const [thicknessMm, setThicknessMm] = useState<number>(3.0);
  const [defaultFinish, setDefaultFinish] = useState('Corte a Laser Brilhante');
  const [defaultComplexity, setDefaultComplexity] = useState('Média');
  const [unitCost, setUnitCost] = useState<number>(145.0);
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (productToEdit) {
      setSku(productToEdit.sku || '');
      setName(productToEdit.name || '');
      setDescription(productToEdit.description || '');
      setDefaultMaterial(productToEdit.default_material || 'Acrílico Cristal Cast');
      setThicknessMm(productToEdit.default_thickness_mm || 3.0);
      setDefaultFinish(productToEdit.default_finish || 'Corte a Laser Brilhante');
      setDefaultComplexity(productToEdit.default_complexity || 'Média');
      setUnitCost(productToEdit.default_unit_cost || 145.0);
      setIsActive(productToEdit.is_active !== undefined ? productToEdit.is_active : true);
    } else {
      setSku('');
      setName('');
      setDescription('');
      setDefaultMaterial('Acrílico Cristal Cast');
      setThicknessMm(3.0);
      setDefaultFinish('Corte a Laser Brilhante');
      setDefaultComplexity('Média');
      setUnitCost(145.0);
      setIsActive(true);
    }
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !name.trim()) {
      toast.error('SKU e Nome são obrigatórios');
      return;
    }

    setIsSubmitting(true);
    try {
      const url = productToEdit ? `/api/products/${productToEdit.id}` : '/api/products';
      const method = productToEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sku: sku.trim(),
          name: name.trim(),
          description: description.trim() || null,
          default_material: defaultMaterial,
          default_thickness_mm: thicknessMm,
          default_finish: defaultFinish,
          default_complexity: defaultComplexity,
          default_unit_cost: unitCost,
          is_active: isActive,
        }),
      });

      if (!res.ok) throw new Error('Falha ao salvar produto');
      const saved = await res.json();
      onProductSaved(saved);
      toast.success(productToEdit ? 'Material atualizado!' : 'Material cadastrado!');
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao salvar material');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-lg font-bold text-slate-900">
            {productToEdit ? 'Editar Material / Chapa' : 'Cadastrar Novo Material de Acrílico'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold p-1">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SKU / Código *</label>
              <input
                type="text"
                required
                placeholder="Ex: ACR-CRIST-4MM"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full text-sm font-mono rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Espessura Padrão (mm)</label>
              <input
                type="number"
                step="0.5"
                min="1"
                value={thicknessMm}
                onChange={(e) => setThicknessMm(parseFloat(e.target.value) || 2)}
                className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nome do Material / Chapa *</label>
            <input
              type="text"
              required
              placeholder="Ex: Acrílico Cristal Cast 4mm (100% Virgem)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Custo Médio m² (R$)</label>
              <input
                type="number"
                step="5"
                value={unitCost}
                onChange={(e) => setUnitCost(parseFloat(e.target.value) || 0)}
                className="w-full text-sm rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Complexidade de Usinagem</label>
              <select
                value={defaultComplexity}
                onChange={(e) => setDefaultComplexity(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white focus:ring-2 focus:ring-blue-600"
              >
                <option value="Baixa">Baixa (Cortes retos simples)</option>
                <option value="Média">Média (Chanfros e dobras)</option>
                <option value="Alta">Alta (Polimento e colagem óptica)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Descrição Técnica / Aplicações</label>
            <textarea
              rows={2}
              placeholder="Ex: Utilizado para displays nobres e troféus corporativos..."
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
              {isSubmitting ? 'Salvando...' : 'Salvar Material'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
