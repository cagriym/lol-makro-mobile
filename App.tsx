import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Linking } from 'react-native';
import * as LinkingModule from 'expo-linking';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    handleDeepLink();
  }, []);

  const parseUrl = (url: string): { token: string; remote: string } | null => {
    try {
      const parsed = LinkingModule.parse(url);
      const params = parsed.queryParams || {};
      
      if (!params.token || !params.remote) return null;
      
      return {
        token: params.token as string,
        remote: decodeURIComponent(params.remote as string),
      };
    } catch {
      return null;
    }
  };

  const redirect = async (remoteUrl: string, token: string) => {
    const target = remoteUrl.endsWith('/') ? remoteUrl : `${remoteUrl}/`;
    const redirectUrl = `${target}mobile/pair?token=${encodeURIComponent(token)}`;
    await Linking.openURL(redirectUrl);
  };

  const handleDeepLink = async () => {
    try {
      const url = await LinkingModule.getInitialURL();
      
      if (!url) {
        setError('URL bulunamadi');
        setLoading(false);
        return;
      }

      const data = parseUrl(url);
      
      if (!data?.token || !data?.remote) {
        setError('Token veya remote URL bulunamadi');
        setLoading(false);
        return;
      }

      await redirect(data.remote, data.token);
      setLoading(false);
    } catch (err) {
      setError('Baglanti hatasi: ' + (err instanceof Error ? err.message : 'Bilinmeyen hata'));
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#c8aa6e" />
        <Text style={styles.status}>Baglanti kuruluyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>Hata</Text>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a1428',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  status: {
    color: '#d7dbe5',
    fontSize: 16,
    marginTop: 15,
    textAlign: 'center',
  },
  errorTitle: {
    color: '#c8aa6e',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  errorText: {
    color: '#ff9ea1',
    fontSize: 16,
    textAlign: 'center',
  },
});