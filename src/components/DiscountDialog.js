import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import RadioGroup from '@mui/material/RadioGroup';
import Radio from '@mui/material/Radio';
import FormControlLabel from '@mui/material/FormControlLabel';
import BusinessService from '../services/businessService';

const STATUS_COLOR = { ACTIVE: 'success', SCHEDULED: 'info', ENDED: 'default' };

function toLocalInput(date) {
  const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
}

export default function DiscountDialog({ product, onClose, onChanged }) {
  const [discounts, setDiscounts] = useState([]);
  const [percent, setPercent] = useState('');
  const [mode, setMode] = useState('now');
  const [start, setStart] = useState(toLocalInput(new Date(Date.now() + 3600000)));
  const [end, setEnd] = useState(toLocalInput(new Date(Date.now() + 7 * 86400000)));

  const load = useCallback(() => {
    BusinessService.getDiscounts(product.id)
      .then(setDiscounts)
      .catch((err) => toast.error(err.message || 'Could not load discounts.'));
  }, [product.id]);

  useEffect(load, [load]);

  async function submit(e) {
    e.preventDefault();
    try {
      await BusinessService.createDiscount(product.id, {
        percent: Number(percent),
        startsAt: mode === 'now' ? null : new Date(start).toISOString(),
        endsAt: new Date(end).toISOString(),
      });
      toast.success(mode === 'now' ? 'Discount is live' : 'Discount scheduled');
      setPercent('');
      load();
      onChanged();
    } catch (err) {
      toast.error(err.message || 'Could not create discount.');
    }
  }

  async function cancel(d) {
    try {
      await BusinessService.cancelDiscount(product.id, d.id);
      toast.success(d.status === 'ACTIVE' ? 'Discount ended' : 'Scheduled discount removed');
      load();
      onChanged();
    } catch (err) {
      toast.error(err.message || 'Could not cancel discount.');
    }
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        Discounts – {product.name} (${product.price.toFixed(2)})
      </DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            required
            type="number"
            label="Discount %"
            inputProps={{ min: 1, max: 90, step: 1 }}
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
            helperText={
              percent ? `New price: $${(product.price * (1 - Number(percent) / 100)).toFixed(2)}` : '1 to 90'
            }
          />
          <RadioGroup row value={mode} onChange={(e) => setMode(e.target.value)}>
            <FormControlLabel value="now" control={<Radio />} label="Start immediately" />
            <FormControlLabel value="later" control={<Radio />} label="Schedule" />
          </RadioGroup>
          {mode === 'later' && (
            <TextField
              required
              type="datetime-local"
              label="Starts"
              InputLabelProps={{ shrink: true }}
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          )}
          <TextField
            required
            type="datetime-local"
            label="Ends"
            InputLabelProps={{ shrink: true }}
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
          <Button type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>
            {mode === 'now' ? 'Apply discount' : 'Schedule discount'}
          </Button>
        </Box>

        <Typography variant="subtitle2">Discount history</Typography>
        {discounts.length === 0 && <Typography color="text.secondary">No discounts yet.</Typography>}
        {discounts.map((d) => (
          <Box key={d.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
            <Box>
              <Typography variant="body2" fontWeight={600}>
                {d.percent}% off <Chip size="small" label={d.status} color={STATUS_COLOR[d.status]} sx={{ ml: 1 }} />
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(d.startsAt).toLocaleString()} → {new Date(d.endsAt).toLocaleString()}
              </Typography>
            </Box>
            {d.status !== 'ENDED' && (
              <Button size="small" color="error" onClick={() => cancel(d)}>
                {d.status === 'ACTIVE' ? 'End now' : 'Remove'}
              </Button>
            )}
          </Box>
        ))}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
