import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { totalItems } = useCart();
  const { isAuthenticated, customer, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  function handleLogout() {
    setAnchorEl(null);
    logout();
    navigate('/');
  }

  return (
    <AppBar position="static" sx={{ bgcolor: '#1a1a2e' }}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Typography
          component={Link}
          to="/"
          variant="h6"
          sx={{ color: '#fff', textDecoration: 'none', fontWeight: 700 }}
        >
          ShopEasy
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {isAuthenticated ? (
            <>
              <Button
                startIcon={<AccountCircleIcon />}
                onClick={(e) => setAnchorEl(e.currentTarget)}
                sx={{ color: '#fff' }}
              >
                {customer?.fullName?.split(' ')[0] || 'My Account'}
              </Button>
              <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                <MenuItem component={Link} to="/account" onClick={() => setAnchorEl(null)}>
                  My Account
                </MenuItem>
                <MenuItem onClick={handleLogout}>Log out</MenuItem>
              </Menu>
            </>
          ) : (
            <Button component={Link} to="/login" startIcon={<AccountCircleIcon />} sx={{ color: '#fff' }}>
              My Account
            </Button>
          )}

          <IconButton component={Link} to="/cart" sx={{ color: '#fff' }}>
            <Badge badgeContent={totalItems} color="error">
              <ShoppingCartIcon />
            </Badge>
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
