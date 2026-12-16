import React, { useState } from 'react';
import { themes } from './src/theme/theme';
import { appStyles } from './src/theme/appStyles';
import AppLayout from './src/components/AppLayout';
import LoginScreen from './src/screens/auth/LoginScreen';
import DashboardScreen from './src/screens/admin/DashboardScreen';
import LoginsScreen from './src/screens/admin/LoginsScreen';
import OrderFoodScreen from './src/screens/guest/OrderFoodScreen';
import BookRoomsScreen from './src/screens/guest/BookRoomsScreen';
import HistoryScreen from './src/screens/guest/HistoryScreen';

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
  const [activeRoute, setActiveRoute] = useState('Dashboard');

  const theme = themes[themeMode];
  const toggleTheme = () =>
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));

  if (!currentUser) {
    return (
      <LoginScreen
        onLogin={(username) => {
          setCurrentUser(username || 'Admin');
          setActiveRoute('Dashboard');
        }}
        theme={theme}
      />
    );
  }

  const renderScreen = () => {
    switch (activeRoute) {
      case 'Logins':
        return <LoginsScreen theme={theme} />;
      case 'OrderFood':
        return <OrderFoodScreen theme={theme} />;
      case 'BookRooms':
        return <BookRoomsScreen theme={theme} />;
      case 'History':
        return <HistoryScreen theme={theme} />;
      case 'Dashboard':
      default:
        return (
          <DashboardScreen
            user={currentUser}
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
      onLogout={() => setCurrentUser(null)}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      {renderScreen()}
    </AppLayout>
  );
}