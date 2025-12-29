import { supabase } from './supabaseClient';
import { StudentRegistration, RegistrationStatus } from '../types';

const TABLE = 'registrations';

export const getRegistrations = async (): Promise<StudentRegistration[]> => {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('submittedAt', { ascending: true });
  if (error) throw error;
  return data as StudentRegistration[];
};

export const saveRegistration = async (data: Omit<StudentRegistration, 'id' | 'submittedAt' | 'status' | 'teamCode'>): Promise<StudentRegistration> => {
  // Get last team code
  const { data: regs } = await supabase
    .from(TABLE)
    .select('teamCode');
  let lastCode = 0;
  if (regs && regs.length > 0) {
    const codes = regs
      .map((r: any) => r.teamCode)
      .filter((code: string) => /^DTS\d{3}$/.test(code))
      .map((code: string) => parseInt(code.replace('DTS', ''), 10));
    if (codes.length > 0) lastCode = Math.max(...codes);
  }
  const nextCode = `DTS${String(lastCode + 1).padStart(3, '0')}`;
  const newRegistration = {
    ...data,
    teamCode: nextCode,
    submittedAt: Date.now(),
    status: RegistrationStatus.PENDING,
  };
  const { data: inserted, error } = await supabase
    .from(TABLE)
    .insert([newRegistration])
    .select();
  if (error) throw error;
  return inserted[0] as StudentRegistration;
};

export const updateRegistrationStatus = async (id: string, status: RegistrationStatus): Promise<void> => {
  const { error } = await supabase
    .from(TABLE)
    .update({ status })
    .eq('id', id);
  if (error) throw error;
};

export const deleteRegistrations = async (ids: string[]): Promise<void> => {
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .in('id', ids);
  if (error) throw error;
};

export const clearAllRegistrations = async (): Promise<void> => {
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .neq('id', '');
  if (error) throw error;
};
