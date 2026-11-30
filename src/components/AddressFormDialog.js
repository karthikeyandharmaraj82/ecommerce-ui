import { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';

const EMPTY_FORM = {
  type: 'SHIPPING',
  label: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  isDefault: false,
};

export default function AddressFormDialog({ open, address, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(address ? { ...EMPTY_FORM, ...address } : EMPTY_FORM);
    }
  }, [open, address]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSave(form);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{address ? 'Edit address' : 'Add address'}</DialogTitle>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField select label="Type" name="type" value={form.type} onChange={handleChange}>
            <MenuItem value="SHIPPING">Shipping</MenuItem>
            <MenuItem value="BILLING">Billing</MenuItem>
          </TextField>
          <TextField
            label="Label (e.g. Home, Office)"
            name="label"
            value={form.label || ''}
            onChange={handleChange}
          />
          <TextField label="Address line 1" name="line1" value={form.line1} onChange={handleChange} required />
          <TextField label="Address line 2" name="line2" value={form.line2 || ''} onChange={handleChange} />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField label="City" name="city" value={form.city} onChange={handleChange} required fullWidth />
            <TextField label="State" name="state" value={form.state} onChange={handleChange} required fullWidth />
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="Postal code"
              name="postalCode"
              value={form.postalCode}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              label="Country"
              name="country"
              value={form.country}
              onChange={handleChange}
              required
              fullWidth
            />
          </Box>
          <FormControlLabel
            control={<Checkbox name="isDefault" checked={form.isDefault} onChange={handleChange} />}
            label="Set as default for this type"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" sx={{ bgcolor: '#1a1a2e' }} disabled={submitting}>
            {submitting ? 'Saving...' : 'Save address'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
