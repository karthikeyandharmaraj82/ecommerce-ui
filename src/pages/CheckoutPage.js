import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import RadioGroup from '@mui/material/RadioGroup';
import Radio from '@mui/material/Radio';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import AddressFormDialog from '../components/AddressFormDialog';
import OrderService from '../services/orderService';
import CustomerService from '../services/customerService';
import { PAYMENT_OPTIONS } from '../utils/accountStore';
import { useCart } from '../contexts/CartContext';

function AddressOption({ address }) {
  return (
    <FormControlLabel
      value={String(address.id)}
      control={<Radio />}
      label={
        <Box>
          <Typography variant="body2" fontWeight={600}>
            {address.label || `${address.city} address`}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {address.line1}
            {address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state} {address.postalCode},{' '}
            {address.country}
          </Typography>
        </Box>
      }
      sx={{ alignItems: 'flex-start', mb: 1 }}
    />
  );
}

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [shippingAddressId, setShippingAddressId] = useState('');
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [billingAddressId, setBillingAddressId] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [submitting, setSubmitting] = useState(false);

  function loadAddresses() {
    setLoadingAddresses(true);
    CustomerService.getAddresses()
      .then((data) => {
        setAddresses(data);
        const defaultShipping = data.find((a) => a.type === 'SHIPPING' && a.isDefault) || data[0];
        if (defaultShipping) setShippingAddressId(String(defaultShipping.id));
      })
      .catch(() => toast.error('Could not load your saved addresses.'))
      .finally(() => setLoadingAddresses(false));
  }

  useEffect(loadAddresses, []);

  useEffect(() => {
    CustomerService.getSettings()
      .then((s) => setPaymentMethod(s.defaultPaymentMethod))
      .catch(() => {});
  }, []);

  async function handleAddAddress(form) {
    try {
      await CustomerService.createAddress(form);
      toast.success('Address added');
      setDialogOpen(false);
      loadAddresses();
    } catch (err) {
      toast.error(err.message || 'Could not save address.');
    }
  }

  async function handlePlaceOrder() {
    if (!shippingAddressId) {
      toast.error('Please select a shipping address.');
      return;
    }
    setSubmitting(true);
    try {
      const placed = await OrderService.placeOrder({
        shippingAddressId: Number(shippingAddressId),
        billingAddressId: billingSameAsShipping ? Number(shippingAddressId) : Number(billingAddressId),
        paymentMethod,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      clearCart();
      if (placed.length === 1) {
        navigate(`/orders/${placed[0].id}`);
      } else {
        toast.info(`Your items ship from ${placed.length} sellers, so they were placed as ${placed.length} separate orders.`);
        navigate('/account', { state: { tab: 2 } });
      }
    } catch (err) {
      toast.error(err.message || 'Failed to place order.');
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return <Typography>Your cart is empty. Add some products before checking out.</Typography>;
  }

  const shippingOptions = addresses.filter((a) => a.type === 'SHIPPING');
  const billingOptions = addresses.filter((a) => a.type === 'BILLING');

  return (
    <Box sx={{ maxWidth: 600 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Checkout
      </Typography>

      {loadingAddresses ? (
        <Typography>Loading your addresses...</Typography>
      ) : (
        <>
          <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6">Shipping address</Typography>
                <Button size="small" onClick={() => setDialogOpen(true)}>
                  Add new
                </Button>
              </Box>
              {shippingOptions.length === 0 ? (
                <Typography color="text.secondary">
                  You don't have a saved address yet. Add one to continue.
                </Typography>
              ) : (
                <RadioGroup value={shippingAddressId} onChange={(e) => setShippingAddressId(e.target.value)}>
                  {shippingOptions.map((address) => (
                    <AddressOption key={address.id} address={address} />
                  ))}
                </RadioGroup>
              )}
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Billing address
              </Typography>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={billingSameAsShipping}
                    onChange={(e) => setBillingSameAsShipping(e.target.checked)}
                  />
                }
                label="Same as shipping address"
              />
              {!billingSameAsShipping &&
                (billingOptions.length === 0 ? (
                  <Typography color="text.secondary">
                    No billing addresses saved. Add one from My Account, or use shipping address.
                  </Typography>
                ) : (
                  <RadioGroup value={billingAddressId} onChange={(e) => setBillingAddressId(e.target.value)}>
                    {billingOptions.map((address) => (
                      <AddressOption key={address.id} address={address} />
                    ))}
                  </RadioGroup>
                ))}
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Payment method
              </Typography>
              <RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                {PAYMENT_OPTIONS.map((opt) => (
                  <FormControlLabel
                    key={opt.value}
                    value={opt.value}
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {opt.label}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {opt.description}
                        </Typography>
                      </Box>
                    }
                    sx={{ alignItems: 'flex-start', mb: 1 }}
                  />
                ))}
              </RadioGroup>
            </CardContent>
          </Card>
        </>
      )}

      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
        Total: ${totalPrice.toFixed(2)}
      </Typography>
      <Button
        variant="contained"
       
        disabled={submitting || loadingAddresses || shippingOptions.length === 0}
        onClick={handlePlaceOrder}
      >
        {submitting ? 'Placing order...' : 'Place order'}
      </Button>

      <AddressFormDialog
        open={dialogOpen}
        address={null}
        onClose={() => setDialogOpen(false)}
        onSave={handleAddAddress}
      />
    </Box>
  );
}
