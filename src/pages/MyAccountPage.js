import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Grid from '@mui/material/Grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import AddressFormDialog from '../components/AddressFormDialog';
import CustomerService from '../services/customerService';
import { ReturnsTab, SettingsTab, PaymentSettingsTab } from '../components/AccountExtras';
import { useAuth } from '../contexts/AuthContext';

function ProfileTab() {
  const { customer, updateCustomer } = useAuth();
  const [form, setForm] = useState({ fullName: customer?.fullName || '', phone: customer?.phone || '' });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const updated = await CustomerService.updateProfile(form);
      updateCustomer(updated);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message || 'Could not update profile.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 420 }}
    >
      <TextField label="Email" value={customer?.email || ''} disabled />
      <TextField
        label="Full name"
        value={form.fullName}
        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
        required
      />
      <TextField
        label="Phone"
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
      />
      <Button type="submit" variant="contained" disabled={submitting}>
        {submitting ? 'Saving...' : 'Save changes'}
      </Button>
    </Box>
  );
}

function AddressesTab() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  function loadAddresses() {
    setLoading(true);
    CustomerService.getAddresses()
      .then(setAddresses)
      .catch(() => toast.error('Could not load addresses.'))
      .finally(() => setLoading(false));
  }

  useEffect(loadAddresses, []);

  function openCreate() {
    setEditingAddress(null);
    setDialogOpen(true);
  }

  function openEdit(address) {
    setEditingAddress(address);
    setDialogOpen(true);
  }

  async function handleSave(form) {
    try {
      if (editingAddress) {
        await CustomerService.updateAddress(editingAddress.id, form);
        toast.success('Address updated');
      } else {
        await CustomerService.createAddress(form);
        toast.success('Address added');
      }
      setDialogOpen(false);
      loadAddresses();
    } catch (err) {
      toast.error(err.message || 'Could not save address.');
    }
  }

  async function handleDelete(id) {
    try {
      await CustomerService.deleteAddress(id);
      toast.success('Address removed');
      loadAddresses();
    } catch (err) {
      toast.error(err.message || 'Could not remove address.');
    }
  }

  if (loading) return <Typography>Loading addresses...</Typography>;

  return (
    <Box>
      <Button startIcon={<AddIcon />} variant="outlined" onClick={openCreate} sx={{ mb: 2 }}>
        Add address
      </Button>

      {addresses.length === 0 && <Typography>No addresses saved yet.</Typography>}

      <Grid container spacing={2}>
        {addresses.map((address) => (
          <Grid item xs={12} sm={6} key={address.id}>
            <Card variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Chip
                      size="small"
                      label={address.type === 'SHIPPING' ? 'Shipping' : 'Billing'}
                      color={address.type === 'SHIPPING' ? 'primary' : 'secondary'}
                      sx={{ mb: 1 }}
                    />
                    {address.isDefault && <Chip size="small" label="Default" sx={{ ml: 1, mb: 1 }} />}
                    {address.label && (
                      <Typography variant="subtitle2" fontWeight={600}>
                        {address.label}
                      </Typography>
                    )}
                    <Typography variant="body2">{address.line1}</Typography>
                    {address.line2 && <Typography variant="body2">{address.line2}</Typography>}
                    <Typography variant="body2">
                      {address.city}, {address.state} {address.postalCode}
                    </Typography>
                    <Typography variant="body2">{address.country}</Typography>
                  </Box>
                  <Box>
                    <IconButton size="small" onClick={() => openEdit(address)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(address.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <AddressFormDialog
        open={dialogOpen}
        address={editingAddress}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
      />
    </Box>
  );
}

const STATUS_COLORS = {
  PLACED: 'default',
  ACCEPTED: 'info',
  PAID: 'info',
  SHIPPED: 'primary',
  DELIVERED: 'success',
  CANCELLED: 'error',
};

function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  function loadOrders() {
    CustomerService.getOrders()
      .then(setOrders)
      .catch(() => toast.error('Could not load order history.'))
      .finally(() => setLoading(false));
  }

  useEffect(loadOrders, []);

  async function handleCancel(id) {
    try {
      await CustomerService.cancelOrder(id);
      toast.success('Order cancelled');
      loadOrders();
    } catch (err) {
      toast.error(err.message || 'Could not cancel order.');
    }
  }

  if (loading) return <Typography>Loading orders...</Typography>;
  if (orders.length === 0) return <Typography>You haven't placed any orders yet.</Typography>;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {orders.map((order) => (
        <Card key={order.id} variant="outlined">
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="subtitle1" fontWeight={600}>
                Order #{order.id}
              </Typography>
              <Chip size="small" label={order.status} color={STATUS_COLORS[order.status] || 'default'} />
            </Box>
            <Typography variant="body2" color="text.secondary">
              Placed on {new Date(order.createdAt).toLocaleDateString()}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              {order.items.map((i) => `${i.productName} x${i.quantity}`).join(', ')}
            </Typography>
            <Typography variant="subtitle2" sx={{ mt: 1 }}>
              Total: ${order.totalAmount.toFixed(2)}
            </Typography>
            {order.statusNote && (
              <Typography variant="body2" color="text.secondary">
                Note: {order.statusNote}
              </Typography>
            )}
            {order.status === 'PLACED' && (
              <Button size="small" color="error" sx={{ mt: 1 }} onClick={() => handleCancel(order.id)}>
                Cancel order
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

export default function MyAccountPage() {
  const location = useLocation();
  const [tab, setTab] = useState(location.state?.tab ?? 0);

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        My Account
      </Typography>
      <Tabs value={tab} onChange={(e, v) => setTab(v)} variant="scrollable" scrollButtons="auto" sx={{ mb: 3 }}>
        <Tab label="Profile" />
        <Tab label="Addresses" />
        <Tab label="Order History" />
        <Tab label="Returns & Refunds" />
        <Tab label="Payment Settings" />
        <Tab label="Account Settings" />
      </Tabs>
      {tab === 0 && <ProfileTab />}
      {tab === 1 && <AddressesTab />}
      {tab === 2 && <OrdersTab />}
      {tab === 3 && <ReturnsTab />}
      {tab === 4 && <PaymentSettingsTab />}
      {tab === 5 && <SettingsTab />}
    </Box>
  );
}
