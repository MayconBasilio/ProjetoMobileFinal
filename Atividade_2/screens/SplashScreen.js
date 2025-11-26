import React, { useEffect } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';

export default function SplashScreen() {
  const router = useRouter();
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;
  const rotateAnim = React.useRef(new Animated.Value(0)).current;
  const startTime = React.useRef(Date.now());

  useEffect(() => {
    // Registrar o tempo de início
    startTime.current = Date.now();

    // Animações de entrada
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 3000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ),
    ]).start();

    // Garantir que a splash screen apareça por pelo menos 2 segundos
    const MIN_DISPLAY_TIME = 2000; // 2 segundos em milissegundos
    
    const navigateAfterMinTime = () => {
      const elapsedTime = Date.now() - startTime.current;
      const remainingTime = Math.max(0, MIN_DISPLAY_TIME - elapsedTime);
      
      if (remainingTime > 0) {
        setTimeout(() => {
          router.replace('/select-db');
        }, remainingTime);
      } else {
        router.replace('/select-db');
      }
    };

    // Aguardar pelo menos 2 segundos antes de navegar
    const timer = setTimeout(navigateAfterMinTime, MIN_DISPLAY_TIME);

    return () => clearTimeout(timer);
  }, []);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      {/* Elementos decorativos de fundo */}
      <View style={styles.backgroundElements}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        <View style={[styles.circle, styles.circle3]} />
        <Animated.View
          style={[
            styles.rotatingCircle,
            {
              transform: [{ rotate }],
            },
          ]}
        >
          <View style={styles.ring} />
        </Animated.View>
      </View>

      {/* Conteúdo principal */}
      <Animated.View
        style={[
          styles.content,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <View style={styles.logoInner}>
              <Text style={styles.logoText}>A</Text>
            </View>
            <View style={styles.logoGlow} />
          </View>
        </View>
        
        <Text variant="displayMedium" style={styles.title}>
          CRUD Alunos
        </Text>
        
        <View style={styles.divider} />
        
        <Text variant="bodyLarge" style={styles.subtitle}>
          Sistema de Gerenciamento de Alunos
        </Text>
        
        <ActivityIndicator
          animating={true}
          size="large"
          style={styles.loader}
          color="#6366f1"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    padding: 20,
    overflow: 'hidden',
  },
  backgroundElements: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  circle: {
    position: 'absolute',
    borderRadius: 1000,
    opacity: 0.1,
  },
  circle1: {
    width: 300,
    height: 300,
    backgroundColor: '#6366f1',
    top: -100,
    right: -100,
  },
  circle2: {
    width: 200,
    height: 200,
    backgroundColor: '#8b5cf6',
    bottom: -50,
    left: -50,
  },
  circle3: {
    width: 150,
    height: 150,
    backgroundColor: '#3b82f6',
    top: '40%',
    left: -75,
  },
  rotatingCircle: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -150,
    marginLeft: -150,
    width: 300,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ring: {
    width: 300,
    height: 300,
    borderRadius: 150,
    borderWidth: 2,
    borderColor: '#6366f1',
    borderStyle: 'dashed',
    opacity: 0.3,
  },
  content: {
    alignItems: 'center',
    zIndex: 1,
  },
  logoContainer: {
    marginBottom: 30,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 12,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    position: 'relative',
  },
  logoGlow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#6366f1',
    opacity: 0.3,
    zIndex: -1,
  },
  logoInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 52,
    fontWeight: 'bold',
    textShadowColor: 'rgba(255, 255, 255, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  title: {
    color: '#f1f5f9',
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    fontSize: 38,
    letterSpacing: 1,
    textShadowColor: 'rgba(99, 102, 241, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  divider: {
    width: 80,
    height: 3,
    backgroundColor: '#6366f1',
    borderRadius: 2,
    marginBottom: 20,
    opacity: 0.8,
  },
  subtitle: {
    color: '#94a3b8',
    marginBottom: 50,
    textAlign: 'center',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  loader: {
    marginTop: 20,
  },
});

