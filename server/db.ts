import { randomUUID } from 'crypto';

const uuidv4 = () => randomUUID();

export interface DBState {
  customers: any[];
  products: any[];
  projects: any[];
  quotes: any[];
  decisions: any[];
  auditLogs: any[];
  modelMetrics: any;
}

const initialCustomers = [
  {
    id: "c1000000-0000-0000-0000-000000000001",
    legal_name: "Acrílicos Design & Comunicação Visual Ltda",
    trade_name: "Design Visual Acrílicos",
    tax_id: "12.345.678/0001-90",
    email: "contato@designvisual.com.br",
    phone: "(11) 98765-4321",
    relationship_started_on: "2023-01-15",
    status: "active",
    commercial_notes: "Cliente corporativo recorrente para displays de PDV e troféus.",
    created_at: "2023-01-15T10:00:00Z",
    updated_at: "2026-02-10T14:30:00Z",
  },
  {
    id: "c1000000-0000-0000-0000-000000000002",
    legal_name: "Studio Arquitetura e Interiores Paulistano",
    trade_name: "Studio Paulistano",
    tax_id: "98.765.432/0001-11",
    email: "projetos@studiopaulistano.com",
    phone: "(11) 97654-3210",
    relationship_started_on: "2023-08-20",
    status: "active",
    commercial_notes: "Exige acabamento polido diamantado de altíssimo padrão.",
    created_at: "2023-08-20T09:00:00Z",
    updated_at: "2026-03-01T11:00:00Z",
  },
  {
    id: "c1000000-0000-0000-0000-000000000003",
    legal_name: "Cenografia Brasil Eventos e Feiras ME",
    trade_name: "Cenografia Brasil",
    tax_id: "45.678.901/0001-22",
    email: "compras@cenografiabrasil.com.br",
    phone: "(21) 99887-6655",
    relationship_started_on: "2024-04-10",
    status: "active",
    commercial_notes: "Projetos em grande escala com prazos curtos de entrega.",
    created_at: "2024-04-10T15:00:00Z",
    updated_at: "2026-04-05T16:20:00Z",
  },
  {
    id: "c1000000-0000-0000-0000-000000000004",
    legal_name: "Ótica & Joalheria Moderna S.A.",
    trade_name: "Joalheria Moderna",
    tax_id: "33.221.100/0001-88",
    email: "gestao@joalheriamoderna.com.br",
    phone: "(19) 98112-3344",
    relationship_started_on: "2024-11-01",
    status: "active",
    commercial_notes: "Displays iluminados e expositores de relógios.",
    created_at: "2024-11-01T12:00:00Z",
    updated_at: "2026-05-12T10:15:00Z",
  },
];

const initialProducts = [
  {
    id: "p1000000-0000-0000-0000-000000000001",
    sku: "ACR-CRIST-2MM",
    name: "Acrílico Cristal Cast 2mm (100% Virgem)",
    description: "Chapa cristal transparente de alta pureza óptica, ideal para displays e porta-folhas.",
    default_material: "Acrílico Cristal Cast",
    default_thickness_mm: 2.0,
    default_finish: "Corte a Laser Brilhante",
    default_complexity: "Baixa",
    default_unit_cost: 95.0, // R$/m²
    is_active: true,
    created_at: "2023-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "p1000000-0000-0000-0000-000000000002",
    sku: "ACR-CRIST-3MM",
    name: "Acrílico Cristal Cast 3mm (100% Virgem)",
    description: "Chapa acrílica cristal de 3mm para troféus, urnas e caixas estruturadas.",
    default_material: "Acrílico Cristal Cast",
    default_thickness_mm: 3.0,
    default_finish: "Corte a Laser Brilhante",
    default_complexity: "Média",
    default_unit_cost: 145.0,
    is_active: true,
    created_at: "2023-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "p1000000-0000-0000-0000-000000000003",
    sku: "ACR-CRIST-5MM",
    name: "Acrílico Cristal Cast 5mm Estrutural",
    description: "Chapa de alta espessura para painéis nobres, placas de homenagem e móveis.",
    default_material: "Acrílico Cristal Cast",
    default_thickness_mm: 5.0,
    default_finish: "Polimento Diamantado",
    default_complexity: "Média",
    default_unit_cost: 235.0,
    is_active: true,
    created_at: "2023-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "p1000000-0000-0000-0000-000000000004",
    sku: "ACR-LEIT-3MM",
    name: "Acrílico Branco Leitoso 3mm Difusor",
    description: "Chapa com difusão de luz homogênea para backlights e luminárias LED.",
    default_material: "Acrílico Leitoso",
    default_thickness_mm: 3.0,
    default_finish: "Corte CNC / Laser",
    default_complexity: "Média",
    default_unit_cost: 160.0,
    is_active: true,
    created_at: "2023-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "p1000000-0000-0000-0000-000000000005",
    sku: "ACR-ESP-2MM-DOUR",
    name: "Acrílico Espelhado Dourado 2mm",
    description: "Chapa decorativa espelhada para logotipos 3D e sinalização de luxo.",
    default_material: "Acrílico Espelhado",
    default_thickness_mm: 2.0,
    default_finish: "Corte Laser Preciso",
    default_complexity: "Alta",
    default_unit_cost: 220.0,
    is_active: true,
    created_at: "2023-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "p1000000-0000-0000-0000-000000000006",
    sku: "ACR-PRETO-3MM",
    name: "Acrílico Black Piano (Preto Brilho) 3mm",
    description: "Chapa preta com acabamento espelhado black piano para bases e totens.",
    default_material: "Acrílico Preto Black Piano",
    default_thickness_mm: 3.0,
    default_finish: "Corte Laser + Bisote",
    default_complexity: "Média",
    default_unit_cost: 155.0,
    is_active: true,
    created_at: "2023-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
];

const initialProjects = [
  {
    id: "pj100000-0000-0000-0000-000000000001",
    customer_id: "c1000000-0000-0000-0000-000000000001",
    name: "Lote 200 Displays de Mesa A4 Inclinado",
    description: "Displays de mesa em acrílico cristal 2mm com dobra térmica dupla.",
    requested_delivery_on: "2026-08-30",
    urgency: "normal",
    delivery_address: "Av. Paulista, 1500 - São Paulo/SP",
    status: "approved",
    created_at: "2026-08-01T10:00:00Z",
    updated_at: "2026-08-05T12:00:00Z",
  },
  {
    id: "pj100000-0000-0000-0000-000000000002",
    customer_id: "c1000000-0000-0000-0000-000000000002",
    name: "Painéis Decorativos Fachada Corporativa",
    description: "Painéis de acrílico cristal 5mm polidos com aplicação de logo espelhado dourado.",
    requested_delivery_on: "2026-08-25",
    urgency: "high",
    delivery_address: "Rua Oscar Freire, 800 - Jardins, São Paulo/SP",
    status: "in_production",
    created_at: "2026-08-08T09:30:00Z",
    updated_at: "2026-08-10T14:00:00Z",
  },
  {
    id: "pj100000-0000-0000-0000-000000000003",
    customer_id: "c1000000-0000-0000-0000-000000000003",
    name: "Urnas de Votação e Cenografia para Feira",
    description: "30 Urnas 30x30cm em acrílico 3mm com tampa de encaixe e cadeado.",
    requested_delivery_on: "2026-08-20",
    urgency: "urgent",
    delivery_address: "Expo Center Norte - Pavilhão Amarelo",
    status: "quoting",
    created_at: "2026-08-12T16:00:00Z",
    updated_at: "2026-08-14T11:00:00Z",
  },
];

const initialQuotes = [
  {
    id: "q1000000-0000-0000-0000-000000000001",
    quote_number: "ORC-2026-0042",
    customer_id: "c1000000-0000-0000-0000-000000000001",
    customer_name: "Acrílicos Design & Comunicação Visual Ltda",
    project_id: "pj100000-0000-0000-0000-000000000001",
    project_name: "Lote 200 Displays de Mesa A4 Inclinado",
    items: [
      {
        id: "qi-1",
        product_id: "p1000000-0000-0000-0000-000000000001",
        product_name: "Display A4 em L Acrílico Cristal 2mm",
        material: "Acrílico Cristal Cast",
        thickness_mm: 2.0,
        width_mm: 210,
        height_mm: 297,
        quantity: 200,
        cut_length_m: 1.1,
        operations: ["laser_cut", "thermoforming_dobra"],
        material_cost: 8.50,
        processing_cost: 3.20,
        labor_cost: 2.10,
        total_base_cost: 13.80,
        suggested_unit_price: 24.50,
        final_unit_price: 24.00,
      }
    ],
    total_base_cost: 2760.00,
    suggested_total: 4900.00,
    final_total: 4800.00,
    status: "accepted",
    prediction: {
      base_cost_total: 2760.00,
      suggested_price: 4900.00,
      price_range_min: 4400.00,
      price_range_ideal: 4900.00,
      price_range_max: 5400.00,
      estimated_margin_percent: 43.75,
      confidence_score: 94,
      model_version: "v1.4-production",
      explanations: [
        { factor: "Volume do Pedido (200 un)", impact_percent: -6.0, impact_value: -312.0, description: "Desconto por lote de alta produtividade" },
        { factor: "Cliente Recorrente Ouro", impact_percent: -4.0, impact_value: -208.0, description: "Margem calibrada para retenção" },
        { factor: "Processo Padrão Dobra L", impact_percent: 0.0, impact_value: 0.0, description: "Gabarito pré-existente na fábrica" }
      ]
    },
    decision: {
      id: "dec-1",
      quote_id: "q1000000-0000-0000-0000-000000000001",
      suggested_price: 4900.00,
      final_price: 4800.00,
      variance_percent: -2.04,
      reason_category: "Fechamento de Lote Estratégico",
      reason_notes: "Arredondamento comercial para R$ 24,00 a unidade.",
      decided_by: "Proprietário (Admin)",
      decided_at: "2026-08-05T12:30:00Z"
    },
    notes: "Entrega em 2 remessas de 100 peças cada.",
    created_at: "2026-08-04T15:00:00Z",
    updated_at: "2026-08-05T12:30:00Z",
  },
  {
    id: "q1000000-0000-0000-0000-000000000002",
    quote_number: "ORC-2026-0043",
    customer_id: "c1000000-0000-0000-0000-000000000002",
    customer_name: "Studio Arquitetura e Interiores Paulistano",
    project_id: "pj100000-0000-0000-0000-000000000002",
    project_name: "Painéis Decorativos Fachada Corporativa",
    items: [
      {
        id: "qi-2",
        product_id: "p1000000-0000-0000-0000-000000000003",
        product_name: "Painel Acrílico Cristal 5mm com Polimento Diamantado 1200x800mm",
        material: "Acrílico Cristal Cast 5mm",
        thickness_mm: 5.0,
        width_mm: 1200,
        height_mm: 800,
        quantity: 4,
        cut_length_m: 4.0,
        operations: ["laser_cut", "diamond_polish", "chamfer_bisote"],
        material_cost: 245.00,
        processing_cost: 95.00,
        labor_cost: 80.00,
        total_base_cost: 420.00,
        suggested_unit_price: 880.00,
        final_unit_price: 880.00,
      },
      {
        id: "qi-3",
        product_id: "p1000000-0000-0000-0000-000000000005",
        product_name: "Logotipo em Letras Acrílico Espelhado Dourado 2mm",
        material: "Acrílico Espelhado Dourado",
        thickness_mm: 2.0,
        width_mm: 600,
        height_mm: 300,
        quantity: 2,
        cut_length_m: 3.5,
        operations: ["laser_cut", "uv_print_backing"],
        material_cost: 85.00,
        processing_cost: 60.00,
        labor_cost: 45.00,
        total_base_cost: 190.00,
        suggested_unit_price: 430.00,
        final_unit_price: 430.00,
      }
    ],
    total_base_cost: 2060.00,
    suggested_total: 4380.00,
    final_total: 4380.00,
    status: "accepted",
    prediction: {
      base_cost_total: 2060.00,
      suggested_price: 4380.00,
      price_range_min: 4000.00,
      price_range_ideal: 4380.00,
      price_range_max: 4800.00,
      estimated_margin_percent: 52.96,
      confidence_score: 91,
      model_version: "v1.4-production",
      explanations: [
        { factor: "Urgência Alta (+15%)", impact_percent: 15.0, impact_value: 570.0, description: "Taxa de sobreposição em escala de produção prioritária" },
        { factor: "Acabamento Nobre Diamantado", impact_percent: 10.0, impact_value: 380.0, description: "Alto valor agregado percebido" }
      ]
    },
    decision: {
      id: "dec-2",
      quote_id: "q1000000-0000-0000-0000-000000000002",
      suggested_price: 4380.00,
      final_price: 4380.00,
      variance_percent: 0.0,
      reason_category: "Aceite Integral da Sugestão da IA",
      reason_notes: "Preço competitivo mantendo margem superior a 50%.",
      decided_by: "Proprietário (Admin)",
      decided_at: "2026-08-10T14:15:00Z"
    },
    notes: "Acompanhar instalação com fita dupla face 3M VHB.",
    created_at: "2026-08-09T11:00:00Z",
    updated_at: "2026-08-10T14:15:00Z",
  },
  {
    id: "q1000000-0000-0000-0000-000000000003",
    quote_number: "ORC-2026-0044",
    customer_id: "c1000000-0000-0000-0000-000000000003",
    customer_name: "Cenografia Brasil Eventos e Feiras ME",
    project_id: "pj100000-0000-0000-0000-000000000003",
    project_name: "Urnas de Votação e Cenografia para Feira",
    items: [
      {
        id: "qi-4",
        product_id: "p1000000-0000-0000-0000-000000000002",
        product_name: "Urna Cúbica 300x300x300mm em Acrílico 3mm com Cadeado",
        material: "Acrílico Cristal Cast 3mm",
        thickness_mm: 3.0,
        width_mm: 300,
        height_mm: 300,
        depth_mm: 300,
        quantity: 30,
        cut_length_m: 2.8,
        operations: ["laser_cut", "acrylic_bonding_colagem", "hinges_dobradica"],
        material_cost: 65.00,
        processing_cost: 25.00,
        labor_cost: 30.00,
        total_base_cost: 120.00,
        suggested_unit_price: 248.00,
        final_unit_price: 248.00,
      }
    ],
    total_base_cost: 3600.00,
    suggested_total: 7440.00,
    final_total: 7440.00,
    status: "pending_decision",
    prediction: {
      base_cost_total: 3600.00,
      suggested_price: 7440.00,
      price_range_min: 6800.00,
      price_range_ideal: 7440.00,
      price_range_max: 8200.00,
      estimated_margin_percent: 51.61,
      confidence_score: 88,
      model_version: "v1.4-production",
      explanations: [
        { factor: "Urgência Crítica (+25%)", impact_percent: 25.0, impact_value: 1488.0, description: "Necessidade de turno extra para atender prazo de 5 dias" },
        { factor: "Colagem Fina com Clorofórmio/Polímero", impact_percent: 8.0, impact_value: 476.0, description: "Operação artesanal de montagem" }
      ]
    },
    notes: "Aguardando decisão final do proprietário sobre aceite do preço sugerido.",
    created_at: "2026-08-14T10:00:00Z",
    updated_at: "2026-08-14T11:00:00Z",
  }
];

const initialAuditLogs = [
  {
    id: "aud-1",
    actor_email: "proprietario@acrilicos.com.br",
    action: "CREATE_CUSTOMER",
    entity_type: "customer",
    entity_id: "c1000000-0000-0000-0000-000000000004",
    summary: "Cadastrou novo cliente Ótica & Joalheria Moderna S.A.",
    created_at: "2024-11-01T12:00:00Z"
  },
  {
    id: "aud-2",
    actor_email: "proprietario@acrilicos.com.br",
    action: "APPROVE_QUOTE",
    entity_type: "quote",
    entity_id: "q1000000-0000-0000-0000-000000000001",
    summary: "Decidiu preço de ORC-2026-0042 em R$ 4.800,00 (Variação -2.0% vs Sugerido)",
    created_at: "2026-08-05T12:30:00Z"
  },
  {
    id: "aud-3",
    actor_email: "proprietario@acrilicos.com.br",
    action: "APPROVE_QUOTE",
    entity_type: "quote",
    entity_id: "q1000000-0000-0000-0000-000000000002",
    summary: "Aceitou 100% da sugestão da IA para ORC-2026-0043 em R$ 4.380,00",
    created_at: "2026-08-10T14:15:00Z"
  }
];

class Database {
  private state: DBState;

  constructor() {
    this.state = {
      customers: [...initialCustomers],
      products: [...initialProducts],
      projects: [...initialProjects],
      quotes: [...initialQuotes],
      decisions: initialQuotes.filter(q => q.decision).map(q => q.decision),
      auditLogs: [...initialAuditLogs],
      modelMetrics: {
        version: "v1.4-production",
        total_quotes_evaluated: 184,
        adherence_rate: 89.2, // > 85% goal from architecture specs!
        average_margin: 48.7,
        total_revenue_generated: 412580.00,
        accepted_rate: 92.4,
        last_trained_at: "2026-08-01T03:00:00Z"
      }
    };
  }

  // --- CUSTOMERS ---
  public getCustomers(search?: string, status?: string, limit = 50, offset = 0) {
    let filtered = [...this.state.customers];
    if (status) {
      filtered = filtered.filter(c => c.status === status);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(c => 
        c.legal_name.toLowerCase().includes(q) ||
        (c.trade_name && c.trade_name.toLowerCase().includes(q)) ||
        (c.tax_id && c.tax_id.toLowerCase().includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q))
      );
    }

    const total = filtered.length;
    const paginated = filtered.slice(offset, offset + limit);

    const items = paginated.map(c => this.enrichCustomerWithMetrics(c));
    return { items, total, limit, offset };
  }

  public getCustomerById(id: string) {
    const customer = this.state.customers.find(c => c.id === id);
    if (!customer) return null;
    return this.enrichCustomerWithMetrics(customer);
  }

  public createCustomer(data: any, actor = "admin@acrilicos.com.br") {
    const newCustomer = {
      id: uuidv4(),
      legal_name: data.legal_name,
      trade_name: data.trade_name || null,
      tax_id: data.tax_id || null,
      email: data.email || null,
      phone: data.phone || null,
      relationship_started_on: data.relationship_started_on || new Date().toISOString().split('T')[0],
      status: data.status || 'active',
      commercial_notes: data.commercial_notes || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.state.customers.unshift(newCustomer);
    this.logAudit(actor, "CREATE_CUSTOMER", "customer", newCustomer.id, `Cadastrou cliente ${newCustomer.legal_name}`);
    return this.enrichCustomerWithMetrics(newCustomer);
  }

  public updateCustomer(id: string, updates: any, actor = "admin@acrilicos.com.br") {
    const index = this.state.customers.findIndex(c => c.id === id);
    if (index === -1) return null;

    this.state.customers[index] = {
      ...this.state.customers[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };

    this.logAudit(actor, "UPDATE_CUSTOMER", "customer", id, `Atualizou dados do cliente ${this.state.customers[index].legal_name}`);
    return this.enrichCustomerWithMetrics(this.state.customers[index]);
  }

  private enrichCustomerWithMetrics(customer: any) {
    const customerProjects = this.state.projects.filter(p => p.customer_id === customer.id);
    const customerQuotes = this.state.quotes.filter(q => q.customer_id === customer.id);
    const acceptedQuotes = customerQuotes.filter(q => q.status === 'accepted');

    const quoted_total = customerQuotes.reduce((sum, q) => sum + (q.suggested_total || 0), 0);
    const finalized_total = acceptedQuotes.reduce((sum, q) => sum + (q.final_total || 0), 0);

    const dates = customerQuotes.map(q => new Date(q.created_at).getTime()).filter(t => !isNaN(t));
    const last_quote_at = dates.length > 0 ? new Date(Math.max(...dates)).toISOString() : null;

    return {
      ...customer,
      metrics: {
        project_count: customerProjects.length,
        quote_count: customerQuotes.length,
        accepted_quote_count: acceptedQuotes.length,
        quoted_total,
        finalized_total,
        last_quote_at,
      }
    };
  }

  // --- PRODUCTS ---
  public getProducts(search?: string, isActive?: boolean, limit = 50, offset = 0) {
    let filtered = [...this.state.products];
    if (isActive !== undefined) {
      filtered = filtered.filter(p => p.is_active === isActive);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    }
    const total = filtered.length;
    const items = filtered.slice(offset, offset + limit);
    return { items, total, limit, offset };
  }

  public getProductById(id: string) {
    return this.state.products.find(p => p.id === id) || null;
  }

  public createProduct(data: any, actor = "admin@acrilicos.com.br") {
    const newProduct = {
      id: uuidv4(),
      sku: data.sku,
      name: data.name,
      description: data.description || null,
      default_material: data.default_material || null,
      default_thickness_mm: data.default_thickness_mm !== undefined ? Number(data.default_thickness_mm) : null,
      default_finish: data.default_finish || null,
      default_complexity: data.default_complexity || 'Média',
      default_unit_cost: data.default_unit_cost !== undefined ? Number(data.default_unit_cost) : null,
      is_active: data.is_active !== undefined ? Boolean(data.is_active) : true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.state.products.unshift(newProduct);
    this.logAudit(actor, "CREATE_PRODUCT", "product", newProduct.id, `Cadastrou produto ${newProduct.sku} - ${newProduct.name}`);
    return newProduct;
  }

  public updateProduct(id: string, updates: any, actor = "admin@acrilicos.com.br") {
    const index = this.state.products.findIndex(p => p.id === id);
    if (index === -1) return null;

    this.state.products[index] = {
      ...this.state.products[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    this.logAudit(actor, "UPDATE_PRODUCT", "product", id, `Atualizou produto ${this.state.products[index].name}`);
    return this.state.products[index];
  }

  // --- PROJECTS ---
  public getProjects(customerId?: string, search?: string, limit = 50, offset = 0) {
    let filtered = [...this.state.projects];
    if (customerId) {
      filtered = filtered.filter(p => p.customer_id === customerId);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    }

    const items = filtered.slice(offset, offset + limit).map(p => {
      const cust = this.state.customers.find(c => c.id === p.customer_id);
      return {
        ...p,
        customer_name: cust ? (cust.trade_name || cust.legal_name) : undefined,
      };
    });

    return { items, total: filtered.length, limit, offset };
  }

  public getProjectById(id: string) {
    const project = this.state.projects.find(p => p.id === id);
    if (!project) return null;
    const cust = this.state.customers.find(c => c.id === project.customer_id);
    return {
      ...project,
      customer_name: cust ? (cust.trade_name || cust.legal_name) : undefined,
    };
  }

  public createProject(data: any, actor = "admin@acrilicos.com.br") {
    const newProject = {
      id: uuidv4(),
      customer_id: data.customer_id,
      name: data.name,
      description: data.description || null,
      requested_delivery_on: data.requested_delivery_on || null,
      urgency: data.urgency || 'normal',
      delivery_address: data.delivery_address || null,
      status: 'draft',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.state.projects.unshift(newProject);
    this.logAudit(actor, "CREATE_PROJECT", "project", newProject.id, `Criou projeto ${newProject.name}`);
    return this.getProjectById(newProject.id);
  }

  public updateProject(id: string, updates: any, actor = "admin@acrilicos.com.br") {
    const index = this.state.projects.findIndex(p => p.id === id);
    if (index === -1) return null;
    this.state.projects[index] = {
      ...this.state.projects[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    this.logAudit(actor, "UPDATE_PROJECT", "project", id, `Atualizou projeto ${this.state.projects[index].name}`);
    return this.getProjectById(id);
  }

  // --- SMART PRICING ENGINE & QUOTES ---
  public calculateSmartPricing(data: {
    customer_id: string;
    urgency?: string;
    items: any[];
  }) {
    const customer = this.getCustomerById(data.customer_id);
    const urgency = data.urgency || 'normal';

    let totalBaseCost = 0;
    const processedItems = data.items.map((item: any) => {
      // Dimensions in meters
      const widthM = (item.width_mm || 300) / 1000;
      const heightM = (item.height_mm || 300) / 1000;
      const qty = item.quantity || 1;
      const areaM2 = widthM * heightM;
      const scrapFactor = 1.25; // 25% allowance for laser cutting scrap

      // Material cost base
      const thickness = item.thickness_mm || 3.0;
      const unitSquareMeterCost = (item.material_cost_per_m2) || (thickness * 48.0); // approx R$ 48/mm/m²
      const materialCostUnit = areaM2 * scrapFactor * unitSquareMeterCost;

      // Laser / CNC Cut cost
      const perimeterM = 2 * (widthM + heightM);
      const cutCostPerM = 3.50 * (thickness / 2); // thicker acryl takes slower feed rate
      const cutCostUnit = perimeterM * cutCostPerM;

      // Operations cost
      const operations: string[] = item.operations || [];
      let opsCostUnit = 0;
      if (operations.includes("thermoforming_dobra")) opsCostUnit += 3.50;
      if (operations.includes("diamond_polish")) opsCostUnit += 8.00;
      if (operations.includes("acrylic_bonding_colagem")) opsCostUnit += 6.50;
      if (operations.includes("uv_print")) opsCostUnit += 12.00;
      if (operations.includes("chamfer_bisote")) opsCostUnit += 4.50;

      // Labor and handling
      const laborCostUnit = 5.00 + (opsCostUnit * 0.4);

      const itemBaseUnitCost = Math.max(1.0, materialCostUnit + cutCostUnit + opsCostUnit + laborCostUnit);
      const itemBaseCostTotal = itemBaseUnitCost * qty;
      totalBaseCost += itemBaseCostTotal;

      return {
        ...item,
        material_cost: Number(materialCostUnit.toFixed(2)),
        processing_cost: Number((cutCostUnit + opsCostUnit).toFixed(2)),
        labor_cost: Number(laborCostUnit.toFixed(2)),
        total_base_cost: Number(itemBaseUnitCost.toFixed(2)),
      };
    });

    // Heuristics / ML Regression Model Simulation based on historical decisions
    let markupFactor = 1.80; // Baseline 80% markup on cost (44.4% margin)
    const explanations: any[] = [];

    // Urgency rule
    if (urgency === 'urgent') {
      markupFactor += 0.35;
      explanations.push({
        factor: "Urgência Crítica (+35%)",
        impact_percent: 35.0,
        impact_value: Number((totalBaseCost * 0.35).toFixed(2)),
        description: "Alocação emergencial de corte a laser e equipe dedicada fora da fila de produção."
      });
    } else if (urgency === 'high') {
      markupFactor += 0.18;
      explanations.push({
        factor: "Urgência Alta (+18%)",
        impact_percent: 18.0,
        impact_value: Number((totalBaseCost * 0.18).toFixed(2)),
        description: "Prazo reduzido com priorização na esteira de acabamento e montagem."
      });
    }

    // Customer tier loyalty discount
    if (customer && customer.metrics) {
      if (customer.metrics.accepted_quote_count >= 5 || customer.metrics.finalized_total > 15000) {
        markupFactor -= 0.12;
        explanations.push({
          factor: "Cliente Recorrente Ouro (-12%)",
          impact_percent: -12.0,
          impact_value: Number((-totalBaseCost * 0.12).toFixed(2)),
          description: "Relacionamento consolidado e histórico comprovado de aprovação rápida."
        });
      } else if (customer.metrics.accepted_quote_count >= 2) {
        markupFactor -= 0.06;
        explanations.push({
          factor: "Fidelidade Bronze (-6%)",
          impact_percent: -6.0,
          impact_value: Number((-totalBaseCost * 0.06).toFixed(2)),
          description: "Desconto de retenção para cliente com pedidos recorrentes."
        });
      }
    }

    // Volume discount
    const totalUnits = data.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    if (totalUnits >= 100) {
      markupFactor -= 0.15;
      explanations.push({
        factor: "Escala de Produção em Lote (-15%)",
        impact_percent: -15.0,
        impact_value: Number((-totalBaseCost * 0.15).toFixed(2)),
        description: "Otimização de tempo de máquina e aproveitamento máximo das chapas 2x1m."
      });
    } else if (totalUnits >= 30) {
      markupFactor -= 0.08;
      explanations.push({
        factor: "Ganho de Escala Médio (-8%)",
        impact_percent: -8.0,
        impact_value: Number((-totalBaseCost * 0.08).toFixed(2)),
        description: "Lote otimizado para setup único de corte laser."
      });
    }

    // Final price estimations
    const suggestedPrice = Math.round(totalBaseCost * markupFactor);
    const minPrice = Math.round(suggestedPrice * 0.90);
    const maxPrice = Math.round(suggestedPrice * 1.15);
    const marginPercent = Number((((suggestedPrice - totalBaseCost) / suggestedPrice) * 100).toFixed(1));

    const prediction = {
      base_cost_total: Number(totalBaseCost.toFixed(2)),
      suggested_price: suggestedPrice,
      price_range_min: minPrice,
      price_range_ideal: suggestedPrice,
      price_range_max: maxPrice,
      estimated_margin_percent: marginPercent,
      confidence_score: 92,
      model_version: this.state.modelMetrics.version,
      explanations,
    };

    return {
      items: processedItems,
      prediction,
    };
  }

  public getQuotes(customerId?: string, search?: string, limit = 50, offset = 0) {
    let filtered = [...this.state.quotes];
    if (customerId) {
      filtered = filtered.filter(q => q.customer_id === customerId);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(quote =>
        quote.quote_number.toLowerCase().includes(q) ||
        quote.customer_name.toLowerCase().includes(q) ||
        (quote.project_name && quote.project_name.toLowerCase().includes(q))
      );
    }

    return {
      items: filtered.slice(offset, offset + limit),
      total: filtered.length,
      limit,
      offset,
    };
  }

  public getQuoteById(id: string) {
    return this.state.quotes.find(q => q.id === id) || null;
  }

  public createQuote(data: any, actor = "admin@acrilicos.com.br") {
    const customer = this.getCustomerById(data.customer_id);
    const project = data.project_id ? this.getProjectById(data.project_id) : null;

    const pricing = this.calculateSmartPricing({
      customer_id: data.customer_id,
      urgency: project?.urgency || 'normal',
      items: data.items || [],
    });

    const quoteNumber = `ORC-${new Date().getFullYear()}-${String(this.state.quotes.length + 45).padStart(4, '0')}`;

    const newQuote = {
      id: uuidv4(),
      quote_number: quoteNumber,
      customer_id: data.customer_id,
      customer_name: customer ? (customer.trade_name || customer.legal_name) : "Cliente",
      project_id: data.project_id || null,
      project_name: project ? project.name : null,
      items: pricing.items,
      total_base_cost: pricing.prediction.base_cost_total,
      suggested_total: pricing.prediction.suggested_price,
      final_total: pricing.prediction.suggested_price,
      status: "pending_decision",
      prediction: pricing.prediction,
      notes: data.notes || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.state.quotes.unshift(newQuote);
    this.logAudit(actor, "CREATE_QUOTE", "quote", newQuote.id, `Gerou orçamento ${quoteNumber} com sugestão de R$ ${newQuote.suggested_total}`);
    return newQuote;
  }

  public recordDecision(quoteId: string, decisionData: {
    final_price: number;
    reason_category: string;
    reason_notes?: string;
  }, actor = "proprietario@acrilicos.com.br") {
    const index = this.state.quotes.findIndex(q => q.id === quoteId);
    if (index === -1) return null;

    const quote = this.state.quotes[index];
    const suggestedPrice = quote.suggested_total;
    const finalPrice = decisionData.final_price;
    const variancePercent = Number((((finalPrice - suggestedPrice) / suggestedPrice) * 100).toFixed(2));

    const decisionRecord = {
      id: uuidv4(),
      quote_id: quoteId,
      suggested_price: suggestedPrice,
      final_price: finalPrice,
      variance_percent: variancePercent,
      reason_category: decisionData.reason_category,
      reason_notes: decisionData.reason_notes || null,
      decided_by: actor,
      decided_at: new Date().toISOString(),
    };

    quote.decision = decisionRecord;
    quote.final_total = finalPrice;
    quote.status = "accepted";
    quote.updated_at = new Date().toISOString();

    this.state.decisions.unshift(decisionRecord);

    // Update model metrics based on decision feedback loop
    this.state.modelMetrics.total_quotes_evaluated += 1;
    if (Math.abs(variancePercent) <= 5.0) {
      // Close to recommendation
      this.state.modelMetrics.adherence_rate = Number(
        (((this.state.modelMetrics.adherence_rate * (this.state.modelMetrics.total_quotes_evaluated - 1)) + 100) / 
        this.state.modelMetrics.total_quotes_evaluated).toFixed(1)
      );
    }
    this.state.modelMetrics.total_revenue_generated += finalPrice;

    this.logAudit(
      actor,
      "RECORD_DECISION",
      "quote",
      quoteId,
      `Decisão de preço registrada para ${quote.quote_number}: Preço Final R$ ${finalPrice.toFixed(2)} (${variancePercent >= 0 ? '+' : ''}${variancePercent}%)`
    );

    return quote;
  }

  // --- AUDIT & METRICS ---
  public getAuditLogs(limit = 100) {
    return this.state.auditLogs.slice(0, limit);
  }

  public getModelMetrics() {
    return this.state.modelMetrics;
  }

  private logAudit(actor: string, action: string, entityType: string, entityId: string, summary: string) {
    const entry = {
      id: uuidv4(),
      actor_email: actor,
      action,
      entity_type: entityType,
      entity_id: entityId,
      summary,
      created_at: new Date().toISOString(),
    };
    this.state.auditLogs.unshift(entry);
  }
}

export const db = new Database();
