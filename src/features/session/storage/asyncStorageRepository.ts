import AsyncStorage from '@react-native-async-storage/async-storage';

import { LocalSessionStorage } from './sessionStorage';

export const sessionRepository = new LocalSessionStorage(AsyncStorage);
