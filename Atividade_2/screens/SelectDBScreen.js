import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Card, Snackbar, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { selectDatabase } from '../services/api';

export default function SelectDBScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarType, setSnackbarType] = useState('success');

  const handleSelectDatabase = async (database) => {
    console.log('Tentando selecionar banco:', database);
    setLoading(true);
    try {
      const result = await selectDatabase(database);
      console.log('Sucesso:', result);
      setSnackbarMessage(result.mensagem || 'Banco selecionado com sucesso!');
      setSnackbarType('success');
      setSnackbarVisible(true);
      
      // Navegar para a lista de alunos após 1 segundo
      setTimeout(() => {
        router.replace('/alunos-list');
      }, 1000);
    } catch (error) {
      console.error('Erro ao selecionar banco:', error);
      setSnackbarMessage(error.erro || 'Erro ao conectar ao banco de dados');
      setSnackbarType('error');
      setSnackbarVisible(true);
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text variant="headlineMedium" style={styles.title}>
          Selecione o Banco de Dados
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Escolha qual banco de dados deseja usar para gerenciar os alunos
        </Text>

        <Card style={styles.card} mode="elevated">
          <Card.Content>
            <View style={styles.cardHeader}>
              <View style={[styles.iconContainer, { backgroundColor: '#3b82f6' }]}>
                <Text style={styles.iconText}>SQL</Text>
              </View>
              <Text variant="titleLarge" style={styles.cardTitle}>
                SQLite
              </Text>
            </View>
            <Text variant="bodyMedium" style={styles.cardDescription}>
              Banco de dados local, leve e rápido. Ideal para desenvolvimento e testes.
            </Text>
          </Card.Content>
          <Card.Actions>
            <Button
              mode="contained"
              onPress={() => handleSelectDatabase('sqlite')}
              disabled={loading}
              style={styles.button}
              buttonColor="#3b82f6"
              textColor="#FFFFFF"
            >
              Usar SQLite
            </Button>
          </Card.Actions>
        </Card>

        <Card style={styles.card} mode="elevated">
          <Card.Content>
            <View style={styles.cardHeader}>
              <View style={[styles.iconContainer, { backgroundColor: '#10b981' }]}>
                <Text style={styles.iconText}>MDB</Text>
              </View>
              <Text variant="titleLarge" style={styles.cardTitle}>
                MongoDB
              </Text>
            </View>
            <Text variant="bodyMedium" style={styles.cardDescription}>
              Banco de dados NoSQL poderoso e escalável. Requer MongoDB instalado e rodando.
            </Text>
          </Card.Content>
          <Card.Actions>
            <Button
              mode="contained"
              onPress={() => handleSelectDatabase('mongodb')}
              disabled={loading}
              style={styles.button}
              buttonColor="#10b981"
              textColor="#FFFFFF"
            >
              Usar MongoDB
            </Button>
          </Card.Actions>
        </Card>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" />
            <Text style={styles.loadingText}>Conectando ao banco de dados...</Text>
          </View>
        )}
      </ScrollView>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={snackbarType === 'error' ? styles.snackbarError : styles.snackbarSuccess}
        theme={{ colors: { onSurface: '#FFFFFF' } }}
      >
        {snackbarMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  scrollContent: {
    padding: 16,
  },
  title: {
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 10,
    fontWeight: 'bold',
    color: '#f1f5f9',
    fontSize: 28,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 30,
    color: '#94a3b8',
    fontSize: 15,
  },
  card: {
    marginBottom: 16,
    backgroundColor: '#1e293b',
    borderRadius: 16,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  cardTitle: {
    marginBottom: 8,
    fontWeight: 'bold',
    color: '#f1f5f9',
    fontSize: 22,
  },
  cardDescription: {
    color: '#94a3b8',
    marginBottom: 8,
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    marginLeft: 'auto',
    borderRadius: 12,
  },
  loadingContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  loadingText: {
    marginTop: 10,
    color: '#94a3b8',
    fontSize: 16,
  },
  snackbarSuccess: {
    backgroundColor: '#10b981',
  },
  snackbarError: {
    backgroundColor: '#ef4444',
  },
});

