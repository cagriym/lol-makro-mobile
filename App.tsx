import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Linking } from 'react-native';
import * as LinkingModule from 'expo-linking';

interface ConnectionUrls {
  token: string;
  local: string;
  remote: string;
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('Baglanti kontrol ediliyor...');

  useEffect(() => {
    handleConnection();
  }, []);

  const parseUrl = (url: string): ConnectionUrls | null => {
    try {
      const parsed = LinkingModule.parse(url);
      const params = parsed.queryParams || {};
      
      if (!params.token) return null;
      
      return {
        token: params.token as string,
        local: (params.local as string) || '',
        remote: (params.remote as string) || '',
      };
    } catch {
      return null;
    }
  };

  const checkUrl = async (url: string, timeout: number = 3000): Promise<boolean> => {
    if (!url) return false;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      
      const response = await fetch(`${url}/api/health`, {
        method: 'GET',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
  };

  const redirect = async (baseUrl: string, token: string) => {
    const target = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const redirectUrl = `${target}mobile/pair?token=${encodeURIComponent(token)}`;
    await Linking.openURL(redirectUrl);
  };

  const handleConnection = async () => {
    try {
      const url = await LinkingModule.getInitialURL();
      
      let urls: ConnectionUrls | null = null;
      
      if (url) {
        urls = parseUrl(url);
      }
      
      if (!urls) {
        const parsed = LinkingModule.parse(url || '');
        urls = {
          token: (parsed.queryParams?.token as string) || '',
          local: decodeURIComponent((parsed.queryParams?.local as string) || ''),
          remote: decodeURIComponent((parsed.queryParams?.remote as string) || ''),
        };
      }

      if (!urls.token) {
        setError('Token bulunamadi. Lutfen QR kodu tekrar tarayin.');
        setLoading(false);
        return;
      }

      setStatus('Local ag kontrol ediliyor...');
      
      if (urls.local) {
        const localOk = await checkUrl(urls.local, 2000);
        if (localOk) {
          setStatus('Local baglanti basarili! Yonlendiriliyor...');
          await redirect(urls.local, urls.token);
          setLoading(false);
          return;
        }
      }

      setStatus('Remote baglanti kontrol ediliyor...');
      
      if (urls.remote) {
        const remoteOk = await checkUrl(urls.remote, 5000);
        if (remoteOk) {
          setStatus('Remote baglanti basarili! Yonlendiriliyor...');
          await redirect(urls.remote, urls.token);
          setLoading(false);
          return;
        }
      }

      setError('Baglanti kurulamadi. PC\'nin internete erisimini kontrol edin.');
    } catch (err) {
      setError('Bilinmeyen hata olustu.');
    }
    
    setLoading(false);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#c8aa6e" />
        <Text style={styles.status}>{status}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>Baglanti Hatasi</Text>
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