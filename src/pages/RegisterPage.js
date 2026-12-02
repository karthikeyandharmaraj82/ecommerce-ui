import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useAuth } from '../contexts/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '', accountType: 'CUSTOMER' });
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  const isBusiness = form.accountType === 'BUSINESS';

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await register(form);
      toast.success('Account created!');
      navigate(user.role === 'BUSINESS' ? '/business' : '/account', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Box sx={{ maxWidth: 420, mx: 'auto' }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Create your account
      </Typography>
      <ToggleButtonGroup
        exclusive
        fullWidth
        color="primary"
        value={form.accountType}
        onChange={(e, v) => v && setForm({ ...form, accountType: v })}
        sx={{ mb: 2 }}
      >
        <ToggleButton value="CUSTOMER">I want to shop</ToggleButton>
        <ToggleButton value="BUSINESS">I'm a business</ToggleButton>
      </ToggleButtonGroup>
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          label={isBusiness ? 'Business name' : 'Full name'}
          name="fullName"
          value={form.fullName}
          onChange={handleChange}
          required
        />
        <TextField
          type="email"
          label="Email"
          name="email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <TextField
          label="Phone (optional)"
          name="phone"
          value={form.phone}
          onChange={handleChange}
        />
        <TextField
          type="password"
          label="Password"
          name="password"
          helperText="At least 6 characters"
          value={form.password}
          onChange={handleChange}
          required
        />
        <Button type="submit" variant="contained" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Create account'}
        </Button>
      </Box>
      <Typography sx={{ mt: 2 }}>
        Already have an account? <Link to="/login">Log in</Link>
      </Typography>
    </Box>
  );
}
