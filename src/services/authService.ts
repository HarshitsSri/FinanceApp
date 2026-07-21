import AsyncStorage from '@react-native-async-storage/async-storage';
import { signJwt, verifyJwt, hashPassword, JwtPayload } from './jwt';

const USERS_KEY = '@finance_app_users';
const TOKEN_KEY = '@finance_app_token';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

async function getUsers(): Promise<Record<string, StoredUser>> {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : {};
}

async function saveUsers(users: Record<string, StoredUser>) {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function signUp(name: string, email: string, password: string): Promise<JwtPayload> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!name.trim() || !normalizedEmail || !password) {
    throw new Error('Name, email, and password are required');
  }
  if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    throw new Error('Enter a valid email address');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters');
  }

  const users = await getUsers();
  if (users[normalizedEmail]) {
    throw new Error('An account with that email already exists');
  }

  const id = Date.now().toString();
  users[normalizedEmail] = {
    id,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  await saveUsers(users);

  const token = signJwt({ sub: id, email: normalizedEmail, name: name.trim() });
  await AsyncStorage.setItem(TOKEN_KEY, token);

  const payload = verifyJwt(token);
  if (!payload) throw new Error('Failed to create session');
  return payload;
}

export async function logIn(email: string, password: string): Promise<JwtPayload> {
  const normalizedEmail = email.trim().toLowerCase();
  const users = await getUsers();
  const user = users[normalizedEmail];
  if (!user) {
    throw new Error('No account found with that email');
  }
  if (user.passwordHash !== hashPassword(password)) {
    throw new Error('Incorrect password');
  }

  const token = signJwt({ sub: user.id, email: user.email, name: user.name });
  await AsyncStorage.setItem(TOKEN_KEY, token);

  const payload = verifyJwt(token);
  if (!payload) throw new Error('Failed to create session');
  return payload;
}

export async function signOut(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

// Reads and verifies the stored JWT. Returns null if missing, tampered, or expired.
export async function getCurrentSession(): Promise<JwtPayload | null> {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  const payload = verifyJwt(token);
  if (!payload) {
    // token was invalid or expired — clear it so we don't keep re-checking
    await AsyncStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return payload;
}
