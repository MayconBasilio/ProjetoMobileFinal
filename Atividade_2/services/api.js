import axios from 'axios';

// Configure o IP do seu computador aqui
// Para emulador Android: use 10.0.2.2
// Para dispositivo físico: use o IP local da sua máquina (ex: 192.168.1.100)
const BASE_URL = 'http://192.168.50.66:3000'; // Altere conforme necessário

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Função para selecionar o banco de dados
export const selectDatabase = async (database) => {
  try {
    console.log('Enviando para:', api.defaults.baseURL + '/select-db');
    console.log('Dados:', { database });
    const response = await api.post('/select-db', { database });
    console.log('Resposta:', response.data);
    return response.data;
  } catch (error) {
    console.error('Erro na requisição:', error);
    console.error('Erro response:', error.response);
    throw error.response?.data || { erro: 'Erro ao conectar com o servidor' };
  }
};

// Função para verificar qual banco está selecionado
export const getCurrentDatabase = async () => {
  try {
    const response = await api.get('/current-db');
    return response.data;
  } catch (error) {
    throw error.response?.data || { erro: 'Erro ao conectar com o servidor' };
  }
};

// Função para listar todos os alunos
export const getAlunos = async () => {
  try {
    const response = await api.get('/alunos');
    return response.data;
  } catch (error) {
    throw error.response?.data || { erro: 'Erro ao buscar alunos' };
  }
};

// Função para buscar um aluno por ID
export const getAlunoById = async (id) => {
  try {
    const response = await api.get(`/alunos/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { erro: 'Erro ao buscar aluno' };
  }
};

// Função para adicionar um novo aluno
export const addAluno = async (aluno) => {
  try {
    const response = await api.post('/alunos', aluno);
    return response.data;
  } catch (error) {
    throw error.response?.data || { erro: 'Erro ao adicionar aluno' };
  }
};

// Função para atualizar um aluno
export const updateAluno = async (id, aluno) => {
  try {
    const response = await api.put(`/alunos/${id}`, aluno);
    return response.data;
  } catch (error) {
    throw error.response?.data || { erro: 'Erro ao atualizar aluno' };
  }
};

// Função para deletar um aluno
export const deleteAluno = async (id) => {
  try {
    const response = await api.delete(`/alunos/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { erro: 'Erro ao deletar aluno' };
  }
};

export default api;

