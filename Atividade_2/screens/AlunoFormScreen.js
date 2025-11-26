import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import {
  Text,
  TextInput,
  Button,
  HelperText,
  Snackbar,
  ActivityIndicator,
} from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MaskInput from 'react-native-mask-input';
import { getAlunoById, addAluno, updateAluno } from '../services/api';

export default function AlunoFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isEditing = !!params.id;

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  // Campos do formulário
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [email, setEmail] = useState('');

  // Erros de validação
  const [nomeError, setNomeError] = useState('');
  const [telefoneError, setTelefoneError] = useState('');
  const [dataNascimentoError, setDataNascimentoError] = useState('');
  const [emailError, setEmailError] = useState('');

  // Máscaras
  const PHONE_MASK = ['(', /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/];
  const DATE_MASK = [/\d/, /\d/, '/', /\d/, /\d/, '/', /\d/, /\d/, /\d/, /\d/];

  useEffect(() => {
    if (isEditing) {
      loadAluno();
    }
  }, []);

  const loadAluno = async () => {
    try {
      const aluno = await getAlunoById(params.id);
      setNome(aluno.nome);
      setTelefone(aluno.telefone);
      setDataNascimento(aluno.dataNascimento);
      setEmail(aluno.email);
    } catch (error) {
      setSnackbarMessage(error.erro || 'Erro ao carregar aluno');
      setSnackbarVisible(true);
      setTimeout(() => router.back(), 2000);
    } finally {
      setInitialLoading(false);
    }
  };

  const validateNome = (value) => {
    if (!value || value.trim().length < 3) {
      setNomeError('Nome deve ter no mínimo 3 caracteres');
      return false;
    }
    setNomeError('');
    return true;
  };

  const validateTelefone = (value) => {
    // Remove caracteres não numéricos
    const cleanPhone = value.replace(/\D/g, '');
    if (cleanPhone.length !== 11) {
      setTelefoneError('Telefone deve ter 11 dígitos');
      return false;
    }
    setTelefoneError('');
    return true;
  };

  const validateDataNascimento = (value) => {
    const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    if (!dateRegex.test(value)) {
      setDataNascimentoError('Data inválida. Use DD/MM/YYYY');
      return false;
    }

    const [, day, month, year] = value.match(dateRegex);
    const date = new Date(year, month - 1, day);
    const isValid =
      date.getFullYear() === parseInt(year) &&
      date.getMonth() === parseInt(month) - 1 &&
      date.getDate() === parseInt(day);

    if (!isValid) {
      setDataNascimentoError('Data inválida');
      return false;
    }

    setDataNascimentoError('');
    return true;
  };

  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setEmailError('Email inválido');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleSubmit = async () => {
    // Validar todos os campos
    const isNomeValid = validateNome(nome);
    const isTelefoneValid = validateTelefone(telefone);
    const isDataValid = validateDataNascimento(dataNascimento);
    const isEmailValid = validateEmail(email);

    if (!isNomeValid || !isTelefoneValid || !isDataValid || !isEmailValid) {
      setSnackbarMessage('Por favor, corrija os erros no formulário');
      setSnackbarVisible(true);
      return;
    }

    setLoading(true);
    try {
      const alunoData = {
        nome: nome.trim(),
        telefone,
        dataNascimento,
        email: email.trim().toLowerCase(),
      };

      if (isEditing) {
        await updateAluno(params.id, alunoData);
        setSnackbarMessage('Aluno atualizado com sucesso!');
      } else {
        await addAluno(alunoData);
        setSnackbarMessage('Aluno cadastrado com sucesso!');
      }

      setSnackbarVisible(true);
      setTimeout(() => router.back(), 1500);
    } catch (error) {
      setSnackbarMessage(error.erro || 'Erro ao salvar aluno');
      setSnackbarVisible(true);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Carregando dados...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text variant="headlineMedium" style={styles.title}>
          {isEditing ? 'Editar Aluno' : 'Novo Aluno'}
        </Text>

        {/* Campo Nome */}
        <TextInput
          label="Nome *"
          value={nome}
          onChangeText={(text) => {
            setNome(text);
            if (nomeError) validateNome(text);
          }}
          onBlur={() => validateNome(nome)}
          mode="outlined"
          style={styles.input}
          error={!!nomeError}
          disabled={loading}
          textColor="#f1f5f9"
          activeOutlineColor="#6366f1"
          outlineColor="#334155"
        />
        <HelperText type="error" visible={!!nomeError}>
          {nomeError}
        </HelperText>

        {/* Campo Telefone com Máscara */}
        <MaskInput
          value={telefone}
          onChangeText={(masked) => {
            setTelefone(masked);
            if (telefoneError) validateTelefone(masked);
          }}
          onBlur={() => validateTelefone(telefone)}
          mask={PHONE_MASK}
          placeholder="(00) 00000-0000"
          placeholderTextColor="#64748b"
          keyboardType="phone-pad"
          style={[
            styles.maskedInput,
            telefoneError ? styles.inputError : null,
          ]}
          editable={!loading}
        />
        <Text style={styles.inputLabel}>Telefone *</Text>
        <HelperText type="error" visible={!!telefoneError}>
          {telefoneError}
        </HelperText>

        {/* Campo Data de Nascimento com Máscara */}
        <MaskInput
          value={dataNascimento}
          onChangeText={(masked) => {
            setDataNascimento(masked);
            if (dataNascimentoError) validateDataNascimento(masked);
          }}
          onBlur={() => validateDataNascimento(dataNascimento)}
          mask={DATE_MASK}
          placeholder="DD/MM/YYYY"
          placeholderTextColor="#64748b"
          keyboardType="numeric"
          style={[
            styles.maskedInput,
            dataNascimentoError ? styles.inputError : null,
          ]}
          editable={!loading}
        />
        <Text style={styles.inputLabel}>Data de Nascimento *</Text>
        <HelperText type="error" visible={!!dataNascimentoError}>
          {dataNascimentoError}
        </HelperText>

        {/* Campo Email */}
        <TextInput
          label="Email *"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (emailError) validateEmail(text);
          }}
          onBlur={() => validateEmail(email)}
          mode="outlined"
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          error={!!emailError}
          disabled={loading}
          textColor="#f1f5f9"
          activeOutlineColor="#6366f1"
          outlineColor="#334155"
        />
        <HelperText type="error" visible={!!emailError}>
          {emailError}
        </HelperText>

        {/* Botões */}
        <Button
          mode="contained"
          onPress={handleSubmit}
          style={[styles.button, { backgroundColor: '#6366f1' }]}
          loading={loading}
          disabled={loading}
          buttonColor="#6366f1"
          textColor="#FFFFFF"
        >
          {isEditing ? 'Atualizar' : 'Cadastrar'}
        </Button>

        <Button
          mode="outlined"
          onPress={() => router.back()}
          style={styles.button}
          disabled={loading}
          textColor="#94a3b8"
          borderColor="#334155"
        >
          Cancelar
        </Button>
      </ScrollView>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
      >
        {snackbarMessage}
      </Snackbar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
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
  scrollContent: {
    padding: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 24,
    fontWeight: 'bold',
    color: '#f1f5f9',
    fontSize: 28,
  },
  input: {
    marginBottom: 4,
    backgroundColor: '#1e293b',
  },
  maskedInput: {
    height: 56,
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    backgroundColor: '#1e293b',
    color: '#f1f5f9',
    marginBottom: 4,
  },
  inputError: {
    borderColor: '#ef4444',
    borderWidth: 2,
  },
  inputLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: -8,
    marginLeft: 14,
    marginBottom: 4,
  },
  button: {
    marginVertical: 8,
    borderRadius: 12,
  },
});

