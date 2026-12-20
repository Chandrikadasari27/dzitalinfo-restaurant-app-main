import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { spacing } from '../../theme/appStyles';
import {
  DEFAULT_CLIENT_CODE,
  getClientCode,
  setClientCode as persistClientCode,
} from '../../config/apiConfig';
import {
  checkMobile,
  normalizeMobile,
  registerCustomer,
} from '../../services/authService';

export default function LoginScreen({ onLogin, onLoginSuccess, theme }) {
  const palette = theme || {
    background: '#FBF5EE',
    surface: '#FFFFFF',
    surfaceAlt: '#F3F4F6',
    border: '#E5E7EB',
    text: '#111827',
    textSecondary: '#6B7280',
    primary: '#D9530F',
    primaryText: '#FFFFFF',
  };

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [mobile, setMobile] = useState('');
  const [fullName, setFullName] = useState('');
  const [clientCode, setClientCode] = useState(
    getClientCode() || DEFAULT_CLIENT_CODE
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async () => {
    const cleanMobile = normalizeMobile(mobile);
    const activeClient = String(clientCode || DEFAULT_CLIENT_CODE).trim();

    if (!activeClient) {
      setError('Please enter Client Code (DB name).');
      return;
    }

    if (cleanMobile.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    persistClientCode(activeClient);
    setError('');
    setInfo('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await checkMobile(cleanMobile, activeClient);

        if (!res.exists) {
          setMode('register');
          setInfo(
            'Mobile number not found. Please register with your full name.'
          );
          return;
        }

        const resolvedName =
          res.user?.full_name ||
          res.user?.name ||
          res.user?.customer_name ||
          'Guest';

        const sessionPayload = {
          username: resolvedName,
          fullName: resolvedName,
          customerName: resolvedName,
          mobile: cleanMobile,
          clientCode: activeClient,
          authMode: 'login',
        };

        onLoginSuccess?.(sessionPayload);
        onLogin?.(sessionPayload);
      } else {
        const cleanName = String(fullName || '').trim();
        if (!cleanName) {
          setError('Please enter your full name.');
          return;
        }

        const created = await registerCustomer(
          cleanName,
          cleanMobile,
          activeClient
        );

        if (!created.success && created.status === 409) {
          setMode('login');
          setInfo('Mobile number already registered. Please login.');
          return;
        }

        if (!created.success) {
          setError(created.message || 'Registration failed.');
          return;
        }

        const resolvedName =
          created.user?.name || created.user?.full_name || cleanName;

        const sessionPayload = {
          username: resolvedName,
          fullName: resolvedName,
          customerName: resolvedName,
          mobile: cleanMobile,
          clientCode: activeClient,
          authMode: 'register',
        };

        onLoginSuccess?.(sessionPayload);
        onLogin?.(sessionPayload);
      }
    } catch (err) {
      setError(err?.message || 'Network error while authenticating.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: palette.background }]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={[
              styles.card,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <Text style={[styles.title, { color: palette.text }]}>
              Dzitalinfo Restaurant
            </Text>
            <Text
              style={[styles.subtitle, { color: palette.textSecondary }]}
            >
              {mode === 'login'
                ? 'Login with your registered mobile number'
                : 'Create your guest profile for dining & room bookings'}
            </Text>

            <View style={[styles.tabs, { borderColor: palette.border }]}>
              <TouchableOpacity
                onPress={() => {
                  setMode('login');
                  setError('');
                  setInfo('');
                }}
                style={[
                  styles.tab,
                  mode === 'login' && { backgroundColor: palette.primary },
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      color:
                        mode === 'login'
                          ? palette.primaryText
                          : palette.text,
                    },
                  ]}
                >
                  Login
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setMode('register');
                  setError('');
                  setInfo('');
                }}
                style={[
                  styles.tab,
                  mode === 'register' && { backgroundColor: palette.primary },
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      color:
                        mode === 'register'
                          ? palette.primaryText
                          : palette.text,
                    },
                  ]}
                >
                  Register
                </Text>
              </TouchableOpacity>
            </View>

            {mode === 'register' && (
              <>
                <Text style={[styles.label, { color: palette.text }]}>
                  Full Name
                </Text>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Enter full name"
                  placeholderTextColor={palette.textSecondary}
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.surfaceAlt,
                      color: palette.text,
                      borderColor: palette.border,
                    },
                  ]}
                />
              </>
            )}

            <Text style={[styles.label, { color: palette.text }]}>
              Mobile Number
            </Text>
            <TextInput
              value={mobile}
              onChangeText={(val) => setMobile(normalizeMobile(val))}
              keyboardType="phone-pad"
              placeholder="Enter 10-digit mobile number"
              placeholderTextColor={palette.textSecondary}
              style={[
                styles.input,
                {
                  backgroundColor: palette.surfaceAlt,
                  color: palette.text,
                  borderColor: palette.border,
                },
              ]}
            />

            <Text style={[styles.label, { color: palette.text }]}>
              Client Code
            </Text>
            <TextInput
              value={clientCode}
              onChangeText={setClientCode}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="Enter client code (DB name)"
              placeholderTextColor={palette.textSecondary}
              style={[
                styles.input,
                {
                  backgroundColor: palette.surfaceAlt,
                  color: palette.text,
                  borderColor: palette.border,
                },
              ]}
            />

            {info ? <Text style={styles.infoText}>{info}</Text> : null}
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity
              onPress={handleSubmit}
              disabled={loading}
              style={[
                styles.button,
                {
                  backgroundColor: palette.primary,
                  opacity: loading ? 0.7 : 1,
                },
              ]}
            >
              {loading ? (
                <ActivityIndicator color={palette.primaryText} />
              ) : (
                <Text
                  style={[styles.buttonText, { color: palette.primaryText }]}
                >
                  {mode === 'login' ? 'Login' : 'Register & Continue'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing?.lg ?? 24,
  },
  card: {
    padding: spacing?.lg ?? 24,
    borderRadius: 16,
    borderWidth: 1,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    marginBottom: spacing?.md ?? 16,
  },
  tabs: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 10,
    padding: 3,
    marginBottom: spacing?.md ?? 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: spacing?.md ?? 16,
    fontSize: 15,
  },
  infoText: {
    color: '#1D4ED8',
    fontSize: 13,
    marginBottom: spacing?.sm ?? 8,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 13,
    marginBottom: spacing?.sm ?? 8,
  },
  button: {
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: spacing?.xs ?? 4,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
  },
});