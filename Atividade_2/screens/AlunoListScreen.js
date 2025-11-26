import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import {
  Text,
  FAB,
  List,
  IconButton,
  Snackbar,
  Portal,
  Dialog,
  Button,
  ActivityIndicator,
  Searchbar,
  Appbar,
} from 'react-native-paper';
import { useRouter, useFocusEffect } from 'expo-router';
import { getAlunos, deleteAluno } from '../services/api';

export default function AlunoListScreen() {
  const router = useRouter();
  const [alunos, setAlunos] = useState([]);
  const [filteredAlunos, setFilteredAlunos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [alunoToDelete, setAlunoToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadAlunos = async () => {
    try {
      const data = await getAlunos();
      setAlunos(data);
      setFilteredAlunos(data);
    } catch (error) {
      setSnackbarMessage(error.erro || 'Erro ao carregar alunos');
      setSnackbarVisible(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAlunos();
  }, []);

  // Recarregar a lista quando a tela receber foco (quando voltar do formulário)
  useFocusEffect(
    useCallback(() => {
      loadAlunos();
    }, [])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadAlunos();
  }, []);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query === '') {
      setFilteredAlunos(alunos);
    } else {
      const filtered = alunos.filter(
        (aluno) =>
          aluno.nome.toLowerCase().includes(query.toLowerCase()) ||
          aluno.email.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredAlunos(filtered);
    }
  };

  const handleDeleteConfirm = (aluno) => {
    setAlunoToDelete(aluno);
    setDialogVisible(true);
  };

  const handleDelete = async () => {
    setDialogVisible(false);
    try {
      // Para MongoDB, use _id. Para SQLite, use id
      const id = alunoToDelete._id || alunoToDelete.id;
      const result = await deleteAluno(id);
      setSnackbarMessage(result.mensagem || 'Aluno removido com sucesso!');
      setSnackbarVisible(true);
      loadAlunos();
    } catch (error) {
      setSnackbarMessage(error.erro || 'Erro ao deletar aluno');
      setSnackbarVisible(true);
    }
    setAlunoToDelete(null);
  };

  const handleEdit = (aluno) => {
    // Para MongoDB, use _id. Para SQLite, use id
    const id = aluno._id || aluno.id;
    router.push(`/aluno-form?id=${id}`);
  };

  const renderItem = ({ item }) => (
    <List.Item
      title={item.nome}
      titleStyle={styles.listItemTitle}
      description={`${item.email}\n${item.telefone} | ${item.dataNascimento}`}
      descriptionStyle={styles.listItemDescription}
      left={(props) => <List.Icon {...props} icon="account" color="#6366f1" />}
      right={(props) => (
        <View style={styles.actions}>
          <IconButton
            {...props}
            icon="pencil"
            iconColor="#8b5cf6"
            onPress={() => handleEdit(item)}
          />
          <IconButton
            {...props}
            icon="delete"
            iconColor="#ef4444"
            onPress={() => handleDeleteConfirm(item)}
          />
        </View>
      )}
      style={styles.listItem}
    />
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Carregando alunos...</Text>
      </View>
    );
  }

  const handleChangeDatabase = () => {
    router.push('/select-db');
  };

  return (
    <View style={styles.container}>
      <Appbar.Header style={styles.header}>
        <Appbar.Content title="Alunos" titleStyle={styles.headerTitle} />
        <Appbar.Action 
          icon="database" 
          onPress={handleChangeDatabase}
          iconColor="#FFFFFF"
        />
      </Appbar.Header>
      
      <Searchbar
        placeholder="Pesquisar por nome ou email"
        onChangeText={handleSearch}
        value={searchQuery}
        style={styles.searchbar}
        iconColor="#6366f1"
        inputStyle={styles.searchInput}
      />

      {filteredAlunos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text variant="headlineSmall" style={styles.emptyText}>
            Nenhum aluno cadastrado
          </Text>
          <Text variant="bodyMedium" style={styles.emptySubtext}>
            Toque no botão + para adicionar um novo aluno
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredAlunos}
          renderItem={renderItem}
          keyExtractor={(item) => (item._id || item.id).toString()}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContainer}
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push('/aluno-form')}
      />

      <Portal>
        <Dialog 
          visible={dialogVisible} 
          onDismiss={() => setDialogVisible(false)}
          style={styles.dialog}
        >
          <Dialog.Title style={styles.dialogTitle}>Confirmar exclusão</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium" style={styles.dialogText}>
              Tem certeza que deseja excluir o aluno {alunoToDelete?.nome}?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button 
              onPress={() => setDialogVisible(false)}
              textColor="#94a3b8"
            >
              Cancelar
            </Button>
            <Button onPress={handleDelete} textColor="#ef4444">
              Excluir
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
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
  header: {
    backgroundColor: '#1e293b',
    elevation: 4,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  loadingText: {
    marginTop: 10,
    color: '#94a3b8',
    fontSize: 16,
  },
  searchbar: {
    margin: 16,
    elevation: 4,
    backgroundColor: '#1e293b',
    borderRadius: 12,
  },
  searchInput: {
    color: '#f1f5f9',
  },
  listContainer: {
    paddingBottom: 80,
    paddingTop: 8,
  },
  listItem: {
    backgroundColor: '#1e293b',
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#6366f1',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    marginBottom: 10,
    textAlign: 'center',
    color: '#f1f5f9',
    fontSize: 20,
    fontWeight: '600',
  },
  emptySubtext: {
    color: '#94a3b8',
    textAlign: 'center',
    fontSize: 14,
  },
  listItemTitle: {
    color: '#f1f5f9',
    fontWeight: '600',
    fontSize: 16,
  },
  listItemDescription: {
    color: '#94a3b8',
    fontSize: 13,
  },
  dialog: {
    backgroundColor: '#1e293b',
  },
  dialogTitle: {
    color: '#f1f5f9',
  },
  dialogText: {
    color: '#cbd5e1',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#6366f1',
  },
});

