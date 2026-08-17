import { Router, Request, Response } from 'express';
import { db } from './db';

export const apiRouter = Router();

// --- Health and System Routes ---
apiRouter.get('/healthz', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

apiRouter.get('/readyz', (_req: Request, res: Response) => {
  res.json({ status: 'ready', database: 'ok' });
});

apiRouter.get('/me', (_req: Request, res: Response) => {
  res.json({
    id: 'u1000000-0000-0000-0000-000000000001',
    auth_subject: 'auth|admin-master',
    email: 'proprietario@acrilicos.com.br',
    display_name: 'Proprietário (Admin)',
    role: 'admin',
    is_active: true,
  });
});

apiRouter.get('/admin/ping', (_req: Request, res: Response) => {
  res.json({
    id: 'u1000000-0000-0000-0000-000000000001',
    auth_subject: 'auth|admin-master',
    email: 'proprietario@acrilicos.com.br',
    display_name: 'Proprietário (Admin)',
    role: 'admin',
    is_active: true,
  });
});

// --- Customers ---
apiRouter.get('/customers', (req: Request, res: Response) => {
  const search = req.query.search as string | undefined;
  const status = req.query.status as string | undefined;
  const limit = parseInt(req.query.limit as string) || 50;
  const offset = parseInt(req.query.offset as string) || 0;

  const result = db.getCustomers(search, status, limit, offset);
  res.json(result);
});

apiRouter.get('/customers/:id', (req: Request, res: Response) => {
  const customer = db.getCustomerById(req.params.id);
  if (!customer) {
    return res.status(404).json({ error: 'Customer not found' });
  }
  res.json(customer);
});

apiRouter.post('/customers', (req: Request, res: Response) => {
  const { legal_name, trade_name, tax_id, email, phone, relationship_started_on, commercial_notes } = req.body;
  if (!legal_name || typeof legal_name !== 'string' || !legal_name.trim()) {
    return res.status(422).json({ error: 'legal_name is required' });
  }

  const newCustomer = db.createCustomer({
    legal_name: legal_name.trim(),
    trade_name,
    tax_id,
    email,
    phone,
    relationship_started_on,
    commercial_notes,
  });

  res.status(201).json(newCustomer);
});

apiRouter.patch('/customers/:id', (req: Request, res: Response) => {
  const updated = db.updateCustomer(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Customer not found' });
  }
  res.json(updated);
});

apiRouter.post('/customers/:id/deactivate', (req: Request, res: Response) => {
  const updated = db.updateCustomer(req.params.id, { status: 'inactive' });
  if (!updated) {
    return res.status(404).json({ error: 'Customer not found' });
  }
  res.json(updated);
});

// --- Products ---
apiRouter.get('/products', (req: Request, res: Response) => {
  const search = req.query.search as string | undefined;
  const activeParam = req.query.active as string | undefined;
  const isActive = activeParam !== undefined ? activeParam === 'true' : undefined;
  const limit = parseInt(req.query.limit as string) || 50;
  const offset = parseInt(req.query.offset as string) || 0;

  const result = db.getProducts(search, isActive, limit, offset);
  res.json(result);
});

apiRouter.get('/products/:id', (req: Request, res: Response) => {
  const product = db.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

apiRouter.post('/products', (req: Request, res: Response) => {
  const { sku, name } = req.body;
  if (!sku || !name) {
    return res.status(422).json({ error: 'sku and name are required' });
  }
  const newProduct = db.createProduct(req.body);
  res.status(201).json(newProduct);
});

apiRouter.patch('/products/:id', (req: Request, res: Response) => {
  const updated = db.updateProduct(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(updated);
});

apiRouter.post('/products/:id/deactivate', (req: Request, res: Response) => {
  const updated = db.updateProduct(req.params.id, { is_active: false });
  if (!updated) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(updated);
});

// --- Projects ---
apiRouter.get('/projects', (req: Request, res: Response) => {
  const customerId = req.query.customer_id as string | undefined;
  const search = req.query.search as string | undefined;
  const limit = parseInt(req.query.limit as string) || 50;
  const offset = parseInt(req.query.offset as string) || 0;

  const result = db.getProjects(customerId, search, limit, offset);
  res.json(result);
});

apiRouter.get('/projects/:id', (req: Request, res: Response) => {
  const project = db.getProjectById(req.params.id);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  res.json(project);
});

apiRouter.post('/projects', (req: Request, res: Response) => {
  const { customer_id, name } = req.body;
  if (!customer_id || !name) {
    return res.status(422).json({ error: 'customer_id and name are required' });
  }
  const project = db.createProject(req.body);
  res.status(201).json(project);
});

apiRouter.patch('/projects/:id', (req: Request, res: Response) => {
  const updated = db.updateProject(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Project not found' });
  }
  res.json(updated);
});

// --- Smart Pricing & Quotes ---
apiRouter.post('/quotes/calculate', (req: Request, res: Response) => {
  const { customer_id, urgency, items } = req.body;
  if (!customer_id || !Array.isArray(items)) {
    return res.status(422).json({ error: 'customer_id and items array are required' });
  }
  const calculation = db.calculateSmartPricing({ customer_id, urgency, items });
  res.json(calculation);
});

apiRouter.get('/quotes', (req: Request, res: Response) => {
  const customerId = req.query.customer_id as string | undefined;
  const search = req.query.search as string | undefined;
  const limit = parseInt(req.query.limit as string) || 50;
  const offset = parseInt(req.query.offset as string) || 0;

  const result = db.getQuotes(customerId, search, limit, offset);
  res.json(result);
});

apiRouter.get('/quotes/:id', (req: Request, res: Response) => {
  const quote = db.getQuoteById(req.params.id);
  if (!quote) {
    return res.status(404).json({ error: 'Quote not found' });
  }
  res.json(quote);
});

apiRouter.post('/quotes', (req: Request, res: Response) => {
  const { customer_id, items } = req.body;
  if (!customer_id || !items || !items.length) {
    return res.status(422).json({ error: 'customer_id and at least one item are required' });
  }
  const newQuote = db.createQuote(req.body);
  res.status(201).json(newQuote);
});

apiRouter.post('/quotes/:id/decide', (req: Request, res: Response) => {
  const { final_price, reason_category, reason_notes } = req.body;
  if (final_price === undefined || !reason_category) {
    return res.status(422).json({ error: 'final_price and reason_category are required' });
  }

  const updatedQuote = db.recordDecision(req.params.id, {
    final_price: Number(final_price),
    reason_category,
    reason_notes,
  });

  if (!updatedQuote) {
    return res.status(404).json({ error: 'Quote not found' });
  }

  res.json(updatedQuote);
});

// --- Audit & Analytics ---
apiRouter.get('/audit', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 100;
  res.json(db.getAuditLogs(limit));
});

apiRouter.get('/models/metrics', (_req: Request, res: Response) => {
  res.json(db.getModelMetrics());
});
