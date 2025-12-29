import { StudentRegistration, RegistrationStatus } from '../types';

const STORAGE_KEY = 'app_registrations_v1';

export const getRegistrations = (): StudentRegistration[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load registrations", error);
    return [];
  }
};

export const saveRegistration = (data: Omit<StudentRegistration, 'id' | 'submittedAt' | 'status' | 'teamCode'>): StudentRegistration => {
  const registrations = getRegistrations();
  // Find the last team code and increment
  let lastCode = 0;
  if (registrations.length > 0) {
    const codes = registrations
      .map(r => r.teamCode)
      .filter(code => /^DTS\d{3}$/.test(code))
      .map(code => parseInt(code.replace('DTS', ''), 10));
    if (codes.length > 0) {
      lastCode = Math.max(...codes);
    }
  }
  const nextCode = `DTS${String(lastCode + 1).padStart(3, '0')}`;
  const newRegistration: StudentRegistration = {
    ...data,
    teamCode: nextCode,
    id: crypto.randomUUID(),
    submittedAt: Date.now(),
    status: RegistrationStatus.PENDING,
  };
  registrations.push(newRegistration);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(registrations));
  return newRegistration;
};

export const updateRegistrationStatus = (id: string, status: RegistrationStatus): StudentRegistration[] => {
  const registrations = getRegistrations();
  const updated = registrations.map(reg => 
    reg.id === id ? { ...reg, status } : reg
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

export const deleteRegistrations = (ids: string[]): StudentRegistration[] => {
  let registrations = getRegistrations();
  registrations = registrations.filter(reg => !ids.includes(reg.id));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(registrations));
  return registrations;
};

export const clearAllRegistrations = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

// Helper to resize image to avoid localStorage limits
export const resizeImage = (file: File, maxWidth: number = 800): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL(file.type));
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};