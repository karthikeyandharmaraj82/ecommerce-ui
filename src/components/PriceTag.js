import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';

// Shows the current price; when a discount is active, also the struck-out list price and % off.
export default function PriceTag({ product, variant = 'h6' }) {
  const discounted = product.discountPercent != null && product.discountedPrice < product.price;
  return (
    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, flexWrap: 'wrap' }}>
      <Typography variant={variant} color="primary" sx={{ fontWeight: 700 }}>
        ${(discounted ? product.discountedPrice : product.price).toFixed(2)}
      </Typography>
      {discounted && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
            ${product.price.toFixed(2)}
          </Typography>
          <Chip size="small" color="success" label={`${product.discountPercent}% off`} />
        </>
      )}
    </Box>
  );
}
