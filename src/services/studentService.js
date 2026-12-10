import { createMetadata, updateMetadata } from '../utils/metadata';
import { database } from '../config/firebase';
import { ref, set, get, update, remove, push } from 'firebase/database';

const STUDENTS_REF = 'students';

export const studentService = {
  async getStudents() {
    const snapshot = await get(ref(database, STUDENTS_REF));
    if (!snapshot.exists()) return [];
    
    const students = [];
    snapshot.forEach((child) => {
      const studentData = child.val();
      students.push({ 
        id: child.key, 
        ...studentData,
        isActive: studentData.isActive !== false
      });
    });
    return students;
  },

  async addStudent(studentData) {
    const newStudentRef = push(ref(database, STUDENTS_REF));
    await set(newStudentRef, {
      ...studentData,
      isActive: true,
      ...createMetadata({
        action: 'create',
        type: 'student'
      }),
    });
    return newStudentRef.key;
  },

  async updateStudent(id, studentData) {
    await update(ref(database, `${STUDENTS_REF}/${id}`), {
      ...studentData,
      isActive: studentData.isActive !== false,
      ...updateMetadata({
        action: 'update',
        type: 'student'
      }),
    });
  },

  async deleteStudent(id) {
    await remove(ref(database, `${STUDENTS_REF}/${id}`));
  },

  async getStudentById(id) {
    const snapshot = await get(ref(database, `${STUDENTS_REF}/${id}`));
    if (!snapshot.exists()) return null;
    const studentData = snapshot.val();
    return { 
      id: snapshot.key, 
      ...studentData,
      isActive: studentData.isActive !== false
    };
  },

  async updateStudentStatus(id, isActive) {
    try {
      await update(ref(database, `${STUDENTS_REF}/${id}`), {
        isActive,
        ...updateMetadata({
          action: 'update',
          type: 'student'
        }),
      });
    } catch (error) {
      console.error('Error updating student status:', error);
      throw error;
    }
  },
}; 