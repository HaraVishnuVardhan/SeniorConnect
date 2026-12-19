import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { currentStudent } from '../data';
import { api } from '../services/api';

const AuthContext = createContext(null);
const DEMO_ENABLED = import.meta.env.VITE_DEMO_MODE !== 'false';

function readStoredStudent() {
  try {
    return JSON.parse(localStorage.getItem('seniorconnect_user'));
  } catch {
    return null;
  }
}

function storeSession(user, token = 'demo-session') {
  localStorage.setItem('seniorconnect_user', JSON.stringify(user));
  localStorage.setItem('seniorconnect_token', token);
}

function normalizeUser(user) {
  const profile = user.profile || {};
  return {
    ...currentStudent,
    ...user,
    department: user.department || user.branch || currentStudent.department,
    batchYear: Number(user.batchYear || currentStudent.batchYear),
    graduationYear: Number(user.graduationYear || (Number(user.batchYear || currentStudent.batchYear) + 4)),
    firstName: (user.name || currentStudent.name).split(' ')[0],
    headline: profile.bio || user.headline || currentStudent.headline,
    bio: profile.bio || user.bio || currentStudent.bio,
    skills: profile.skills || user.skills || currentStudent.skills,
    interests: profile.interests || user.interests || currentStudent.interests,
    profileVisible: profile.directoryVisible ?? user.profileVisible ?? currentStudent.profileVisible,
    directMessagePreference: user.contactPreferences?.allowConnectionRequests === false ? 'none' : 'connections',
  };
}

export function AuthProvider({ children }) {
  const [student, setStudent] = useState(readStoredStudent);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (student) storeSession(student, localStorage.getItem('seniorconnect_token') || 'demo-session');
  }, [student]);

  const login = async ({ rollNumber, password }) => {
    setIsLoading(true);
    try {
      const result = await api.auth.login({ rollNumber, password });
      const user = normalizeUser(result.user || result.data?.user);
      storeSession(user, result.token || result.data?.token);
      setStudent(user);
      return { mode: 'live' };
    } catch (error) {
      if (!DEMO_ENABLED) throw error;
      const demoUser = { ...currentStudent, rollNumber: rollNumber?.toUpperCase() || currentStudent.rollNumber };
      storeSession(demoUser);
      setStudent(demoUser);
      return { mode: 'demo' };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async ({ name, rollNumber, password }) => {
    setIsLoading(true);
    try {
      const result = await api.auth.register({ name, rollNumber, password });
      const user = normalizeUser(result.user || result.data?.user);
      storeSession(user, result.token || result.data?.token);
      setStudent(user);
      return { mode: 'live' };
    } catch (error) {
      if (!DEMO_ENABLED) throw error;
      const match = rollNumber?.toUpperCase().match(/^AM\.EN\.U4(EEE|ELC)(\d{2})\d{3}$/);
      if (!match) throw new Error('Enter an ID like AM.EN.U4ELC24049.');
      const batchYear = 2000 + Number(match[2]);
      const demoUser = {
        ...currentStudent,
        name: name || currentStudent.name,
        firstName: (name || currentStudent.name).split(' ')[0],
        rollNumber: rollNumber.toUpperCase(),
        department: match[1],
        batchYear,
        graduationYear: batchYear + 4
      };
      storeSession(demoUser);
      setStudent(demoUser);
      return { mode: 'demo' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('seniorconnect_user');
    localStorage.removeItem('seniorconnect_token');
    setStudent(null);
  };

  const updateProfile = async (changes) => {
    const next = {
      ...student,
      ...changes,
      firstName: student.name.split(' ')[0],
      skills: changes.skills || student.skills,
    };
    if (localStorage.getItem('seniorconnect_token') === 'demo-session') {
      setStudent(next);
      return next;
    }
    const response = await api.users.updateMe({
      profile: {
        bio: changes.bio,
        skills: changes.skills,
        directoryVisible: changes.profileVisible,
      },
      contactPreferences: { allowConnectionRequests: changes.directMessagePreference !== 'none' },
    });
    const updated = normalizeUser(response.user);
    setStudent(updated);
    return updated;
  };

  const value = useMemo(() => ({ student, isLoading, login, register, logout, updateProfile, demoEnabled: DEMO_ENABLED }), [student, isLoading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
