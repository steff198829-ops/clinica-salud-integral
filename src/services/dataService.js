import {
  collection,
  getDocs,
  setDoc,
  addDoc,
  doc,
  deleteDoc
} from 'firebase/firestore';
import { db, isFirebaseEnabled } from './firebase';
import { initialAppointments, initialDoctors, initialPatients } from '../data/seedData';

const fallbackData = {
  pacientes: initialPatients,
  medicos: initialDoctors,
  citas: initialAppointments
};

const localRead = (key) => {
  const stored = localStorage.getItem(key);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(key, JSON.stringify(fallbackData[key] || []));
  return fallbackData[key] || [];
};

const localWrite = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const cleanData = (data) => {
  const copy = { ...data };
  delete copy.id;
  return copy;
};

export const listRecords = async (collectionName) => {
  if (isFirebaseEnabled()) {
    const snapshot = await getDocs(collection(db, collectionName));
    return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
  }
  return localRead(collectionName);
};

export const saveRecord = async (collectionName, data) => {
  if (isFirebaseEnabled()) {
    if (data.id) {
      await setDoc(doc(db, collectionName, data.id), cleanData(data), { merge: true });
      return data.id;
    }
    const ref = await addDoc(collection(db, collectionName), cleanData(data));
    return ref.id;
  }

  const records = localRead(collectionName);
  if (data.id) {
    const updated = records.map((item) => (item.id === data.id ? { ...item, ...data } : item));
    localWrite(collectionName, updated);
    return data.id;
  }

  const prefix = collectionName.substring(0, 3);
  const id = `${prefix}-${Date.now()}`;
  localWrite(collectionName, [{ ...data, id }, ...records]);
  return id;
};

export const removeRecord = async (collectionName, id) => {
  if (isFirebaseEnabled()) {
    await deleteDoc(doc(db, collectionName, id));
    return;
  }
  const records = localRead(collectionName);
  localWrite(collectionName, records.filter((item) => item.id !== id));
};

export const resetDemoData = () => {
  localWrite('pacientes', initialPatients);
  localWrite('medicos', initialDoctors);
  localWrite('citas', initialAppointments);
};
