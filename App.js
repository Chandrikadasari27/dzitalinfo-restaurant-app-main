import React, { useState } from 'react';
import { themes } from './src/theme/appStyles';
import { getClientCode, setClientCode } from './src/config/apiConfig';
import AppLayout from './src/components/AppLayout';
import LoginScreen from './src/screens/auth/LoginScreen';
import DashboardScreen from './src/screens/admin/DashboardScreen';
import LoginsScreen from './src/screens/admin/LoginsScreen';
import OrderFoodScreen from './src/screens/guest/OrderFoodScreen';
import BookRoomsScreen from './src/screens/guest/BookRoomsScreen';
import HistoryScreen from './src/screens/HistoryScreen';

const ROUTE_TITLES = {
  Dashboard: 'Dashboard',
  Logins: 'Master • Logins',
  OrderFood: 'Order Food & Dining',
  BookRooms: 'Book a Room',
  History: 'History & Activity',
};

export default function App() {
  const [themeMode, setThemeMode] = useState('light');
  const [currentUser, setCurrentUser] = useState(null);
  const [userMobile, setUserMobile] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [branch, setBranch] = useState('');
  const [clientCode, setClientCodeState] = useState(getClientCode() || '');
  const [otpToken, setOtpToken] = useState('');
  const [activeRoute, setActiveRoute] = useState('Dashboard');
  const [recentOrders, setRecentOrders] = useState([]);

  const theme = themes[themeMode];
  const toggleTheme = () =>
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));

  const handleLogin = (payload) => {
    if (typeof payload === 'string') {
      setCurrentUser(payload.trim() || 'Admin');
      setActiveRoute('Dashboard');
      return;
    }

    const nextUser = String(payload?.username || '').trim() || 'Admin';
    const nextClient = String(payload?.clientCode || '').trim();
    const nextMobile = String(payload?.mobile || payload?.phone || '').replace(/\D/g, '');
    const nextName = String(
      payload?.customerName || payload?.name || payload?.fullName || ''
    ).trim();
    const nextBranch = String(payload?.branch || '').trim();

    if (nextClient) {
      setClientCode(nextClient);
      setClientCodeState(nextClient);
    }

    setCurrentUser(nextUser);
    if (nextMobile) setUserMobile(nextMobile);
    if (nextName) setCustomerName(nextName);
    if (nextBranch) setBranch(nextBranch);
    if (payload?.otpToken) setOtpToken(String(payload.otpToken));
    setActiveRoute('Dashboard');
  };

  const handleOrderPlaced = (orderReceipt) => {
    if (!orderReceipt?.orderRef) return;
    setRecentOrders((prev) => {
      const withoutDup = prev.filter((o) => o.orderRef !== orderReceipt.orderRef);
      return [orderReceipt, ...withoutDup];
    });
  };

  const handleReorder = () => {
    setActiveRoute('OrderFood');
  };

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} theme={theme} />;
  }

  const displayUser = customerName || currentUser;

  const renderScreen = () => {
    switch (activeRoute) {
      case 'Logins':
        return <LoginsScreen theme={theme} clientCode={clientCode} />;
      case 'OrderFood':
        return (
          <OrderFoodScreen
            theme={theme}
            branch={branch}
            username={currentUser}
            customerName={displayUser}
            mobile={userMobile}
            clientCode={clientCode}
            onOrderPlaced={handleOrderPlaced}
          />
        );
      case 'BookRooms':
        return (
          <BookRoomsScreen
            theme={theme}
            branch={branch}
            mobile={userMobile}
            clientCode={clientCode}
          />
        );
      case 'History':
        return (
          <HistoryScreen
            user={{
              name: displayUser,
              fullName: displayUser,
              mobile: userMobile,
            }}
            selectedBranch={branch}
            theme={theme}
            themeMode={themeMode}
            clientCode={clientCode}
            localOrders={recentOrders}
            onReorder={handleReorder}
          />
        );
      case 'Dashboard':
      default:
        return (
          <DashboardScreen
            user={displayUser}
            clientCode={clientCode}
            onNavigate={setActiveRoute}
            theme={theme}
          />
        );
    }
  };

  return (
    <AppLayout
      title={ROUTE_TITLES[activeRoute] || 'Dashboard'}
      activeRoute={activeRoute}
      onNavigate={setActiveRoute}
      onLogout={() => {
        setCurrentUser(null);
        setOtpToken('');
        setRecentOrders([]);
      }}
      theme={theme}
      themeMode={themeMode}
      onToggleTheme={toggleTheme}
      user={displayUser}
      mobile={userMobile}
      clientCode={clientCode}
    >
      {renderScreen()}
    </AppLayout>
  );
}