import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import OrderService from '../services/orderService';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    OrderService.getOrder(id)
      .then(setOrder)
      .catch(() => setError('Order not found.'));
  }, [id]);

  if (error) return <Typography color="error">{error}</Typography>;
  if (!order) return <Typography>Loading...</Typography>;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start' }}>
      <Typography variant="h4">Thank you, {order.customerName}!</Typography>
      <Typography>Your order #{order.id} has been placed.</Typography>
      <Typography>Status: {order.status}</Typography>
      {order.paymentMethod && (
        <Typography>Payment: {String(order.paymentMethod).replace(/_/g, ' ')}</Typography>
      )}

      <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="subtitle2" fontWeight={600}>
            Shipping address
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {order.shippingAddress}
          </Typography>
        </Box>
        <Box>
          <Typography variant="subtitle2" fontWeight={600}>
            Billing address
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {order.billingAddress}
          </Typography>
        </Box>
      </Box>

      <TableContainer component={Paper} sx={{ width: '100%' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>Quantity</TableCell>
              <TableCell>Unit price</TableCell>
              <TableCell>Subtotal</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {order.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.productName}</TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>${item.unitPrice.toFixed(2)}</TableCell>
                <TableCell>${(item.unitPrice * item.quantity).toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Typography variant="h6" fontWeight={700}>
        Total: ${order.totalAmount.toFixed(2)}
      </Typography>
      <Button component={Link} to="/" variant="outlined">
        Continue shopping
      </Button>
    </Box>
  );
}
