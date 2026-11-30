import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useCart } from '../contexts/CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();

  function handleAddToCart() {
    addItem(product, 1);
    toast.success(`${product.name} added to cart`);
  }

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <CardActionArea component={Link} to={`/products/${product.id}`}>
        <CardMedia component="img" height="160" image={product.imageUrl} alt={product.name} />
        <CardContent>
          <Typography variant="subtitle1" fontWeight={600} noWrap>
            {product.name}
          </Typography>
          <Typography variant="h6" sx={{ color: '#ff5a5f' }}>
            ${product.price.toFixed(2)}
          </Typography>
        </CardContent>
      </CardActionArea>
      <CardContent sx={{ pt: 0, mt: 'auto' }}>
        <Button
          fullWidth
          variant="contained"
          disabled={product.stock === 0}
          onClick={handleAddToCart}
          sx={{ bgcolor: '#1a1a2e' }}
        >
          {product.stock === 0 ? 'Out of stock' : 'Add to cart'}
        </Button>
      </CardContent>
    </Card>
  );
}
