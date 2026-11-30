import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import ProductService from '../services/productService';
import { useCart } from '../contexts/CartContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    ProductService.getProduct(id)
      .then(setProduct)
      .catch(() => setError('Product not found.'));
  }, [id]);

  if (error) return <Typography color="error">{error}</Typography>;
  if (!product) return <Typography>Loading...</Typography>;

  return (
    <Grid container spacing={4}>
      <Grid item xs={12} md={6}>
        <Box
          component="img"
          src={product.imageUrl}
          alt={product.name}
          sx={{ width: '100%', borderRadius: 2 }}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <Typography variant="h4" fontWeight={700}>
          {product.name}
        </Typography>
        {product.categoryName && <Chip label={product.categoryName} sx={{ my: 1 }} />}
        <Typography sx={{ my: 2 }}>{product.description}</Typography>
        <Typography variant="h5" sx={{ color: '#ff5a5f', fontWeight: 700 }}>
          ${product.price.toFixed(2)}
        </Typography>
        <Typography sx={{ my: 1 }}>
          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
        </Typography>

        <TextField
          type="number"
          label="Quantity"
          size="small"
          inputProps={{ min: 1, max: product.stock }}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
          sx={{ width: 120, my: 2 }}
        />

        <Box>
          <Button
            variant="contained"
            disabled={product.stock === 0}
            sx={{ bgcolor: '#1a1a2e' }}
            onClick={() => {
              addItem(product, quantity);
              toast.success(`${product.name} added to cart`);
              navigate('/cart');
            }}
          >
            Add to cart
          </Button>
        </Box>
      </Grid>
    </Grid>
  );
}
