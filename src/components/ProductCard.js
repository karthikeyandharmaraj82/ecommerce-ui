import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import PriceTag from './PriceTag';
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
          <PriceTag product={product} />
        </CardContent>
      </CardActionArea>
      <CardContent sx={{ pt: 0, mt: 'auto' }}>
        <Button
          fullWidth
          variant="contained"
          disabled={product.stock === 0}
          onClick={handleAddToCart}
         
        >
          {product.stock === 0 ? 'Out of stock' : 'Add to cart'}
        </Button>
      </CardContent>
    </Card>
  );
}
