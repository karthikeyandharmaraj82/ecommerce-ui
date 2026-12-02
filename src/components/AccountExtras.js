import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import CustomerService from '../services/customerService';
import { useAuth } from '../contexts/AuthContext';
import { PAYMENT_OPTIONS } from '../utils/accountStore';

const RETURN_STEPS = ['Requested', 'Approved', 'Picked up', 'Refunded'];
const STATUS_STEP = { REQUESTED: 0, APPROVED: 1, PICKED_UP: 2, REFUNDED: 3, REJECTED: 0, CANCELLED: 0 };
const REASONS = ['Damaged or defective', 'Wrong item received', 'Not as described', 'No longer needed', 'Other'];
const RETURN_WINDOW_DAYS = 7;

export function ReturnsTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [returns, setReturns] = useState([]);
  const [form, setForm] = useState({ orderId: '', reason: REASONS[0], comment: '' });

  function refresh() {
    return Promise.all([CustomerService.getOrders(), CustomerService.getReturns()])
      .then(([o, r]) => {
        setOrders(o);
        setReturns(r);
      })
      .catch(() => toast.error('Could not load returns.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    refresh();
  }, []);

  const activeIds = new Set(returns.filter((r) => r.status !== 'CANCELLED' && r.status !== 'REJECTED').map((r) => r.orderId));
  const eligible = orders.filter(
    (o) =>
      o.status === 'DELIVERED' &&
      !activeIds.has(o.id) &&
      Date.now() - new Date(o.createdAt).getTime() < RETURN_WINDOW_DAYS * 3 * 86400000
  );
  const cancelledOrders = orders.filter((o) => o.status === 'CANCELLED');
  const visibleReturns = returns.filter((r) => r.status !== 'CANCELLED');

  async function submit(e) {
    e.preventDefault();
    try {
      await CustomerService.createReturn({ ...form, orderId: Number(form.orderId) });
      setForm({ orderId: '', reason: REASONS[0], comment: '' });
      toast.success('Return requested');
      refresh();
    } catch (err) {
      toast.error(err.message || 'Could not request return.');
    }
  }

  async function cancelReturn(id) {
    try {
      await CustomerService.cancelReturn(id);
      toast.success('Return request cancelled');
      refresh();
    } catch (err) {
      toast.error(err.message || 'Could not cancel request.');
    }
  }

  if (loading) return <Typography>Loading...</Typography>;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 700 }}>
      <Card variant="outlined">
        <CardContent component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h6">Request a return</Typography>
          {eligible.length === 0 ? (
            <Typography color="text.secondary">No delivered orders are eligible for return right now.</Typography>
          ) : (
            <>
              <TextField select required label="Order" value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })}>
                {eligible.map((o) => (
                  <MenuItem key={o.id} value={o.id}>
                    Order #{o.id} – ${o.totalAmount.toFixed(2)}
                  </MenuItem>
                ))}
              </TextField>
              <TextField select label="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}>
                {REASONS.map((r) => (
                  <MenuItem key={r} value={r}>{r}</MenuItem>
                ))}
              </TextField>
              <TextField multiline minRows={2} label="Comments (optional)" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
              <Button type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Submit return request</Button>
            </>
          )}
        </CardContent>
      </Card>

      <Typography variant="h6">Track returns &amp; refunds</Typography>
      {visibleReturns.length === 0 && cancelledOrders.length === 0 && (
        <Typography color="text.secondary">No returns or refunds yet.</Typography>
      )}
      {visibleReturns.map((r) => {
        const step = STATUS_STEP[r.status];
        return (
          <Card key={r.id} variant="outlined">
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography fontWeight={600}>Return for order #{r.orderId}</Typography>
                <Chip size="small" label={r.status === 'REJECTED' ? 'Rejected' : RETURN_STEPS[step]} color={r.status === 'REJECTED' ? 'error' : step === 3 ? 'success' : 'default'} />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {r.reason} · Refund ${r.refundAmount.toFixed(2)} · Requested {new Date(r.createdAt).toLocaleDateString()}
              </Typography>
              {r.businessNote && (
                <Typography variant="body2" sx={{ mb: 1 }}>Store note: {r.businessNote}</Typography>
              )}
              {r.status !== 'REJECTED' && (
              <Stepper activeStep={step} alternativeLabel>
                {RETURN_STEPS.map((label) => (
                  <Step key={label}><StepLabel>{label}</StepLabel></Step>
                ))}
              </Stepper>
              )}
              {r.status === 'REQUESTED' && (
                <Button size="small" color="error" sx={{ mt: 2 }} onClick={() => cancelReturn(r.id)}>
                  Cancel request
                </Button>
              )}
            </CardContent>
          </Card>
        );
      })}
      {cancelledOrders.map((o) => (
        <Card key={`c${o.id}`} variant="outlined">
          <CardContent sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography>Order #{o.id} cancelled</Typography>
            <Typography color="text.secondary">Refund ${o.totalAmount.toFixed(2)} (if prepaid)</Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

function useSettings() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    CustomerService.getSettings()
      .then(setSettings)
      .catch(() => toast.error('Could not load settings.'));
  }, []);

  async function update(patch, message) {
    const next = { ...settings, ...patch };
    setSettings(next);
    try {
      setSettings(await CustomerService.updateSettings(next));
      if (message) toast.success(message);
    } catch (err) {
      setSettings(settings);
      toast.error(err.message || 'Could not save settings.');
    }
  }

  return [settings, update];
}

export function SettingsTab() {
  const { customer } = useAuth();
  const [prefs, update] = useSettings();

  if (!prefs) return <Typography>Loading...</Typography>;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', maxWidth: 420 }}>
      <Typography variant="h6">Account settings</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Notifications for {customer?.email}</Typography>
      <FormControlLabel control={<Switch checked={prefs.orderEmails} onChange={() => update({ orderEmails: !prefs.orderEmails })} />} label="Order & shipping updates by email" />
      <FormControlLabel control={<Switch checked={prefs.promoEmails} onChange={() => update({ promoEmails: !prefs.promoEmails })} />} label="Offers and promotions by email" />
      <FormControlLabel control={<Switch checked={prefs.smsAlerts} onChange={() => update({ smsAlerts: !prefs.smsAlerts })} />} label="SMS delivery alerts" />
    </Box>
  );
}

export function PaymentSettingsTab() {
  const [prefs, update] = useSettings();

  if (!prefs) return <Typography>Loading...</Typography>;

  return (
    <Box sx={{ maxWidth: 500 }}>
      <Typography variant="h6">Payment settings</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Your default method is pre-selected at checkout.
      </Typography>
      <RadioGroup
        value={prefs.defaultPaymentMethod}
        onChange={(e) => update({ defaultPaymentMethod: e.target.value }, 'Default payment method saved')}
      >
        {PAYMENT_OPTIONS.map((o) => (
          <FormControlLabel
            key={o.value}
            value={o.value}
            control={<Radio />}
            sx={{ alignItems: 'flex-start', mb: 1 }}
            label={
              <Box>
                <Typography variant="body2" fontWeight={600}>{o.label}</Typography>
                <Typography variant="body2" color="text.secondary">{o.description}</Typography>
              </Box>
            }
          />
        ))}
      </RadioGroup>
    </Box>
  );
}
