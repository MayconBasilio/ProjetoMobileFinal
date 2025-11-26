import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { PaperProvider, MD3DarkTheme } from 'react-native-paper';

import { useColorScheme } from '@/hooks/use-color-scheme';

const customDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#6366f1',
    background: '#0f172a',
    surface: '#1e293b',
    surfaceVariant: '#334155',
    onSurface: '#f1f5f9',
    onBackground: '#f1f5f9',
    error: '#ef4444',
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <PaperProvider theme={customDarkTheme}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen 
            name="index" 
            options={{ headerShown: false }} 
          />
          <Stack.Screen 
            name="select-db" 
            options={{ 
              title: 'Selecionar Banco',
              headerStyle: { backgroundColor: '#1e293b' },
              headerTintColor: '#f1f5f9',
            }} 
          />
          <Stack.Screen 
            name="alunos-list" 
            options={{ headerShown: false }} 
          />
          <Stack.Screen 
            name="aluno-form" 
            options={{ 
              title: 'Formulário de Aluno',
              headerStyle: { backgroundColor: '#1e293b' },
              headerTintColor: '#f1f5f9',
            }} 
          />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <StatusBar style="light" />
      </ThemeProvider>
    </PaperProvider>
  );
}
