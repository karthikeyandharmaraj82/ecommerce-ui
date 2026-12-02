import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import DiscountDialog from '../components/DiscountDialog';
import MenuItem from '@mui/material/MenuItem';
import BusinessService from '../services/businessService';
import CategoryService from '../services/categoryService';

const ORDER_COLORS = { PLACED: 'warning', ACCEPTED: 'info', SHIPPED: 'primary', DELIVERED: 'success', CANCELLED: 'error' };
const RETURN_COLORS = { REQUESTED: 'warning', APPROVED: 'info', PICKED_UP: 'primary', REFUNDED: 'success', REJECTED: 'error', CANCELLED: 'default' };
const ORDER_FILTERS = ['ALL', 'PLACED', 'ACCEPTED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

// next actions per status: [label, targetStatus, needsReason, color]
const ORDER_ACTIONS = {
  PLACED: [['Accept', 'ACCEPTED'], ['Reject', 'CANCELLED', true]],
  ACCEPTED: [['Mark shipped', 'SHIPPED'], ['Cancel', 'CANCELLED', true]],
  SHIPPED: [['Mark delivered', 'DELIVERED'], ['Cancel', 'CANCELLED', true]],
};
const RETURN_ACTIONS = {
  REQUESTED: [['Approve', 'APPROVED'], ['Reject', 'REJECTED', true]],
  APPROVED: [['Mark picked up', 'PICKED_UP']],
  PICKED_UP: [['Issue refund', 'REFUNDED']],
};

function useReasonDialog() {
  const [pending, setPending] = useState(null); // { label, run }
  const [reason, setReason] = useState('');

  const dialog = (
    <Dialog open={Boolean(pending)} onClose={() => setPending(null)} fullWidth maxWidth="xs">
      <DialogTitle>{pending?.label}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={2}
          margin="dense"
          label="Reason (shown to the customer)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setPending(null)}>Back</Button>
        <Button
          variant="contained"
          color="error"
          disabled={!reason.trim()}
          onClick={() => {
            pending.run(reason.trim());
            setPending(null);
          }}
        >
          Confirm
        </Button>
      </DialogActions>
    </Dialog>
  );

  function ask(label, run) {
    setReason('');
    setPending({ label, run });
  }

  return [dialog, ask];
}

function ActionButtons({ actions, onAction }) {
  if (!actions) return null;
  return (
    <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
      {actions.map(([label, status, needsReason]) => (
        <Button
          key={label}
          size="small"
          variant={needsReason ? 'outlined' : 'contained'}
          color={needsReason ? 'error' : 'primary'}
          onClick={() => onAction(label, status, needsReason)}
        >
          {label}
        </Button>
      ))}
    </Box>
  );
}

function OrdersPanel() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('PLACED');
  const [loading, setLoading] = useState(true);
  const [dialog, ask] = useReasonDialog();

  const load = useCallback(() => {
    setLoading(true);
    BusinessService.getOrders(filter === 'ALL' ? null : filter)
      .then(setOrders)
      .catch((err) => toast.error(err.message || 'Could not load orders.'))
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(load, [load]);

  async function change(order, status, note) {
    try {
      await BusinessService.updateOrderStatus(order.id, status, note);
      toast.success(`Order #${order.id} updated`);
      load();
    } catch (err) {
      toast.error(err.message || 'Could not update order.');
    }
  }

  function handleAction(order) {
    return (label, status, needsReason) =>
      needsReason ? ask(`${label} order #${order.id}`, (note) => change(order, status, note)) : change(order, status);
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        {ORDER_FILTERS.map((f) => (
          <Chip key={f} label={f} color={filter === f ? 'primary' : 'default'} onClick={() => setFilter(f)} />
        ))}
      </Box>
      {loading ? (
        <Typography>Loading orders...</Typography>
      ) : orders.length === 0 ? (
        <Typography color="text.secondary">No orders in this view.</Typography>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {orders.map((o) => (
            <Card key={o.id} variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography fontWeight={600}>Order #{o.id}</Typography>
                  <Chip size="small" label={o.status} color={ORDER_COLORS[o.status] || 'default'} />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {o.customerName} ({o.customerEmail}) · {new Date(o.createdAt).toLocaleString()}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {o.items.map((i) => `${i.productName} x${i.quantity}`).join(', ')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Ship to: {o.shippingAddress}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Payment: {String(o.paymentMethod).replace(/_/g, ' ')}
                </Typography>
                <Typography variant="subtitle2" sx={{ mt: 1 }}>
                  Total: ${o.totalAmount.toFixed(2)}
                </Typography>
                {o.statusNote && (
                  <Typography variant="body2" color="text.secondary">
                    Note: {o.statusNote}
                  </Typography>
                )}
                <ActionButtons actions={ORDER_ACTIONS[o.status]} onAction={handleAction(o)} />
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
      {dialog}
    </Box>
  );
}

function ReturnsPanel() {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialog, ask] = useReasonDialog();

  const load = useCallback(() => {
    BusinessService.getReturns()
      .then(setReturns)
      .catch((err) => toast.error(err.message || 'Could not load returns.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  async function change(r, status, note) {
    try {
      await BusinessService.updateReturnStatus(r.id, status, note);
      toast.success(`Return for order #${r.orderId} updated`);
      load();
    } catch (err) {
      toast.error(err.message || 'Could not update return.');
    }
  }

  if (loading) return <Typography>Loading returns...</Typography>;
  if (returns.length === 0) return <Typography color="text.secondary">No return requests.</Typography>;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {returns.map((r) => (
        <Card key={r.id} variant="outlined">
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography fontWeight={600}>
                Return for order #{r.orderId} · {r.customerName}
              </Typography>
              <Chip size="small" label={r.status.replace('_', ' ')} color={RETURN_COLORS[r.status] || 'default'} />
            </Box>
            <Typography variant="body2" color="text.secondary">
              {r.reason} · Refund ${r.refundAmount.toFixed(2)} · {new Date(r.createdAt).toLocaleDateString()}
            </Typography>
            {r.comment && <Typography variant="body2">Customer: {r.comment}</Typography>}
            {r.businessNote && (
              <Typography variant="body2" color="text.secondary">
                Note: {r.businessNote}
              </Typography>
            )}
            <ActionButtons
              actions={RETURN_ACTIONS[r.status]}
              onAction={(label, status, needsReason) =>
                needsReason
                  ? ask(`${label} return for order #${r.orderId}`, (note) => change(r, status, note))
                  : change(r, status)
              }
            />
          </CardContent>
        </Card>
      ))}
      {dialog}
    </Box>
  );
}

const MOVEMENT_LABELS = {
  OPENING: 'Opening stock',
  STOCK_ADDED: 'Stock added',
  STOCK_REMOVED: 'Stock removed',
  ORDER_ACCEPTED: 'Order accepted',
  ORDER_CANCELLED: 'Order cancelled',
};

function StockDialogs({ product, mode, onClose, onChanged }) {
  const [qty, setQty] = useState('');
  const [note, setNote] = useState('');
  const [history, setHistory] = useState(null);

  useEffect(() => {
    setQty('');
    setNote('');
    setHistory(null);
    if (mode === 'history' && product) {
      BusinessService.getStockMovements(product.id)
        .then(setHistory)
        .catch((err) => toast.error(err.message || 'Could not load stock history.'));
    }
  }, [mode, product]);

  if (!product || !mode) return null;

  if (mode === 'history') {
    return (
      <Dialog open onClose={onClose} fullWidth maxWidth="md">
        <DialogTitle>Stock history – {product.name} (current stock {product.stock})</DialogTitle>
        <DialogContent>
          {!history ? (
            <Typography>Loading...</Typography>
          ) : history.length === 0 ? (
            <Typography color="text.secondary">No stock movements yet.</Typography>
          ) : (
            <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', '& td, & th': { p: 1, textAlign: 'left', borderBottom: '1px solid #e0e0e0', fontSize: 13 } }}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Change</th>
                  <th>Balance</th>
                  <th>Note</th>
                  <th>By</th>
                </tr>
              </thead>
              <tbody>
                {history.map((m) => (
                  <tr key={m.id}>
                    <td>{new Date(m.createdAt).toLocaleString()}</td>
                    <td>{MOVEMENT_LABELS[m.type] || m.type}</td>
                    <td style={{ color: m.quantityChange < 0 ? '#D32F2F' : '#2E7D32', fontWeight: 600 }}>
                      {m.quantityChange > 0 ? `+${m.quantityChange}` : m.quantityChange}
                    </td>
                    <td>{m.balanceAfter}</td>
                    <td>{m.note}</td>
                    <td>{m.createdBy}</td>
                  </tr>
                ))}
              </tbody>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Close</Button>
        </DialogActions>
      </Dialog>
    );
  }

  const add = mode === 'add';

  async function submit(e) {
    e.preventDefault();
    try {
      await BusinessService.adjustStock(product.id, add, Number(qty), note.trim());
      toast.success(add ? 'Stock added' : 'Stock removed');
      onChanged();
      onClose();
    } catch (err) {
      toast.error(err.message || 'Could not update stock.');
    }
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={submit}>
        <DialogTitle>
          {add ? 'Add stock' : 'Remove stock'} – {product.name}
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Current stock: {product.stock}
          </Typography>
          <TextField
            autoFocus
            required
            type="number"
            label="Quantity"
            inputProps={{ min: 1, max: add ? undefined : product.stock, step: 1 }}
            value={qty}
            onChange={(e) => setQty(e.target.value)}
          />
          <TextField
            required={!add}
            multiline
            minRows={2}
            label={add ? 'Note (e.g. supplier, PO number)' : 'Reason (e.g. damaged, expired)'}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" color={add ? 'primary' : 'error'}>
            {add ? 'Add' : 'Remove'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

const EMPTY_PRODUCT = { name: '', description: '', price: '', stock: '', imageUrl: '', categoryId: '' };

function ProductsPanel() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // { id?, ...form }
  const [discountProduct, setDiscountProduct] = useState(null);
  const [stockTarget, setStockTarget] = useState({ product: null, mode: null });

  const load = useCallback(() => {
    BusinessService.getProducts()
      .then(setProducts)
      .catch((err) => toast.error(err.message || 'Could not load products.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
    CategoryService.getCategories().then(setCategories).catch(() => {});
  }, [load]);

  async function save(e) {
    e.preventDefault();
    const payload = {
      name: editing.name,
      description: editing.description,
      price: Number(editing.price),
      stock: Number(editing.stock),
      imageUrl: editing.imageUrl,
      categoryId: editing.categoryId === '' ? null : Number(editing.categoryId),
    };
    try {
      if (editing.id) await BusinessService.updateProduct(editing.id, payload);
      else await BusinessService.createProduct(payload);
      toast.success('Product saved');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.message || 'Could not save product.');
    }
  }

  async function remove(p) {
    try {
      await BusinessService.deleteProduct(p.id);
      toast.success('Product deleted');
      load();
    } catch (err) {
      toast.error(err.message || 'Could not delete product.');
    }
  }

  const set = (k) => (e) => setEditing({ ...editing, [k]: e.target.value });

  return (
    <Box>
      <Button variant="contained" sx={{ mb: 2 }} onClick={() => setEditing({ ...EMPTY_PRODUCT })}>
        Add product
      </Button>
      {loading ? (
        <Typography>Loading products...</Typography>
      ) : products.length === 0 ? (
        <Typography color="text.secondary">You haven't listed any products yet. Add one so customers can buy from you.</Typography>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {products.map((p) => (
            <Card key={p.id} variant="outlined">
              <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                <Box>
                  <Typography fontWeight={600}>{p.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    ${p.price.toFixed(2)}
                    {p.discountPercent != null &&
                      ` → $${p.discountedPrice.toFixed(2)} (${p.discountPercent}% off until ${new Date(p.discountEndsAt).toLocaleString()})`}{' '}
                    · Stock {p.stock}
                    {p.categoryName ? ` · ${p.categoryName}` : ''}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <Button size="small" onClick={() => setStockTarget({ product: p, mode: 'add' })}>
                    Add stock
                  </Button>
                  <Button size="small" disabled={p.stock === 0} onClick={() => setStockTarget({ product: p, mode: 'remove' })}>
                    Remove stock
                  </Button>
                  <Button size="small" onClick={() => setDiscountProduct(p)}>
                    Discount
                  </Button>
                  <Button size="small" onClick={() => setStockTarget({ product: p, mode: 'history' })}>
                    History
                  </Button>
                  <Button size="small" onClick={() => setEditing({ ...p, categoryId: p.categoryId ?? '', description: p.description || '', imageUrl: p.imageUrl || '' })}>
                    Edit
                  </Button>
                  <Button size="small" color="error" onClick={() => remove(p)}>
                    Delete
                  </Button>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
      {discountProduct && (
        <DiscountDialog product={discountProduct} onClose={() => setDiscountProduct(null)} onChanged={load} />
      )}
      <StockDialogs
        product={stockTarget.product}
        mode={stockTarget.mode}
        onClose={() => setStockTarget({ product: null, mode: null })}
        onChanged={load}
      />
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} fullWidth maxWidth="sm">
        {editing && (
          <form onSubmit={save}>
            <DialogTitle>{editing.id ? 'Edit product' : 'Add product'}</DialogTitle>
            <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <TextField label="Name" required value={editing.name} onChange={set('name')} sx={{ mt: 1 }} />
              <TextField label="Description" multiline minRows={2} value={editing.description} onChange={set('description')} />
              <TextField label="Price" type="number" required inputProps={{ min: 0, step: '0.01' }} value={editing.price} onChange={set('price')} />
              {!editing.id && (
                <TextField label="Opening stock" type="number" required inputProps={{ min: 0, step: 1 }} value={editing.stock} onChange={set('stock')} />
              )}
              <TextField label="Image URL" value={editing.imageUrl} onChange={set('imageUrl')} />
              <TextField select label="Category" value={editing.categoryId} onChange={set('categoryId')}>
                <MenuItem value="">None</MenuItem>
                {categories.map((c) => (
                  <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                ))}
              </TextField>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" variant="contained">Save</Button>
            </DialogActions>
          </form>
        )}
      </Dialog>
    </Box>
  );
}

export default function BusinessDashboardPage() {
  const [tab, setTab] = useState(0);

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Order Management
      </Typography>
      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="Orders" />
        <Tab label="Returns & Refunds" />
        <Tab label="My Products" />
      </Tabs>
      {tab === 0 && <OrdersPanel />}
      {tab === 1 && <ReturnsPanel />}
      {tab === 2 && <ProductsPanel />}
    </Box>
  );
}
