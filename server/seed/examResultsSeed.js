import { ExamResult } from '../models/ExamResult.js';
import { User } from '../models/User.js';

// Seed data for Probability & Statistics MID-I exam
export async function seedExamResults() {
  const EXAM_TYPE = 'MID-I';
  const COURSE_CODE = 'P&S';
  const COURSE_NAME = 'Probability & Statistics';
  const SECTION = 'CSE-5';
  const YEAR = 2;
  const SEMESTER = 2;
  const EXAM_DATE = new Date('2024-03-15');

  // Question mapping with CO and Taxonomy
  const questionMap = {
    'Q1a': { co: 'CO1', taxonomy: 'Apply', maxMarks: 2 },
    'Q1b': { co: 'CO1', taxonomy: 'Understand', maxMarks: 2 },
    'Q1c': { co: 'CO2', taxonomy: 'Understand', maxMarks: 2 },
    'Q1d': { co: 'CO2', taxonomy: 'Apply', maxMarks: 2 },
    'Q1e': { co: 'CO3', taxonomy: 'Understand', maxMarks: 2 },
    'Q2a': { co: 'CO1', taxonomy: 'Remember', maxMarks: 6 },
    'Q2b': { co: 'CO1', taxonomy: 'Understand', maxMarks: 6 },
    'Q3a': { co: 'CO1', taxonomy: 'Understand', maxMarks: 6 },
    'Q3b': { co: 'CO1', taxonomy: 'Apply', maxMarks: 6 },
    'Q4a': { co: 'CO2', taxonomy: 'Apply', maxMarks: 6 },
    'Q4b': { co: 'CO2', taxonomy: 'Apply', maxMarks: 6 },
    'Q5a': { co: 'CO2', taxonomy: 'Remember', maxMarks: 6 },
    'Q5b': { co: 'CO2', taxonomy: 'Remember', maxMarks: 6 },
    'Q6': { co: 'CO3', taxonomy: 'Understand', maxMarks: 6 },
    'Q7': { co: 'CO3', taxonomy: 'Understand', maxMarks: 6 },
  };

  // Raw data from the exam results
  const rawData = [
    { hallTicket: '24L31A05P7', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: null, Q7: 6.0, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05P8', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 4.0, Q6: null, Q7: 6.0, total: 24, partA: 10.0, partB: 14.0 },
    { hallTicket: '24L31A05P9', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 1.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: 6.0, Q4b: 2.0, Q5a: null, Q5b: null, Q6: 4.0, Q7: null, total: 21, partA: 9.0, partB: 12.0 },
    { hallTicket: '24L31A05Q0', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 4.0, Q6: 6.0, Q7: null, total: 24, partA: 10.0, partB: 14.0 },
    { hallTicket: '24L31A05Q1', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 5.0, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 14.5 },
    { hallTicket: '24L31A05Q2', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 2.0, Q5b: 4.0, Q6: null, Q7: 6.0, total: 22, partA: 10.0, partB: 12.0 },
    { hallTicket: '24L31A05Q3', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: 6.0, Q4b: 6.0, Q5a: null, Q5b: null, Q6: null, Q7: 6.0, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05Q4', Q1a: 1.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: 5.0, Q3b: 3.0, Q4a: null, Q4b: null, Q5a: null, Q5b: null, Q6: null, Q7: 3.0, total: 17, partA: 9.0, partB: 7.5 },
    { hallTicket: '24L31A05Q5', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: 3.0, Q4b: 3.0, Q5a: null, Q5b: null, Q6: null, Q7: 5.0, total: 22, partA: 10.0, partB: 11.5 },
    { hallTicket: '24L31A05Q6', Q1a: 0.0, Q1b: 0.0, Q1c: 0.0, Q1d: 0.0, Q1e: 0.0, Q2a: null, Q2b: null, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: null, Q5b: null, Q6: null, Q7: null, total: 0, partA: 0.0, partB: 0.0, isAbsent: true },
    { hallTicket: '24L31A05Q7', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: null, Q4b: null, Q5a: 4.0, Q5b: 6.0, Q6: 4.0, Q7: null, total: 23, partA: 10.0, partB: 13.0 },
    { hallTicket: '24L31A05Q8', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 1.0, Q1e: 1.0, Q2a: 4.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: 4.0, Q4b: 2.0, Q5a: null, Q5b: null, Q6: 5.0, Q7: null, total: 19, partA: 8.0, partB: 10.5 },
    { hallTicket: '24L31A05Q9', Q1a: 2.0, Q1b: 2.0, Q1c: 1.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: null, Q7: 6.0, total: 24, partA: 9.0, partB: 15.0 },
    { hallTicket: '24L31A05R0', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: null, Q4a: 6.0, Q4b: 6.0, Q5a: null, Q5b: null, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05R1', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 2.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: 6.0, Q5a: 6.0, Q5b: null, Q6: null, Q7: null, total: 20, partA: 10.0, partB: 10.0 },
    { hallTicket: '24L31A05R2', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: null, Q4a: 6.0, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: null, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05R3', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: 6.0, Q5a: 6.0, Q5b: 6.0, Q6: null, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05R4', Q1a: 2.0, Q1b: 0.0, Q1c: 2.0, Q1d: 2.0, Q1e: 0.0, Q2a: null, Q2b: 4.0, Q3a: null, Q3b: null, Q4a: 1.0, Q4b: null, Q5a: 4.0, Q5b: null, Q6: 6.0, Q7: null, total: 14, partA: 6.0, partB: 7.5 },
    { hallTicket: '24L31A05R5', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 0.0, Q2a: null, Q2b: 2.0, Q3a: 4.0, Q3b: null, Q4a: 6.0, Q4b: null, Q5a: 3.0, Q5b: null, Q6: null, Q7: null, total: 16, partA: 8.0, partB: 7.5 },
    { hallTicket: '24L31A05R6', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: null, Q4a: 6.0, Q4b: 6.0, Q5a: null, Q5b: null, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05R7', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: null, Q4a: 6.0, Q4b: 6.0, Q5a: null, Q5b: null, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05R8', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: null, Q4a: 6.0, Q4b: 6.0, Q5a: null, Q5b: null, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05R9', Q1a: 2.0, Q1b: 2.0, Q1c: 1.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: null, Q4a: 6.0, Q4b: 6.0, Q5a: 6.0, Q5b: null, Q6: null, Q7: null, total: 24, partA: 9.0, partB: 15.0 },
    { hallTicket: '24L31A05S0', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 4.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: 6.0, Q5a: 6.0, Q5b: 6.0, Q6: null, Q7: null, total: 24, partA: 10.0, partB: 14.0 },
    { hallTicket: '24L31A05S1', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: null, Q4a: 6.0, Q4b: 6.0, Q5a: null, Q5b: null, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05S2', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: null, Q4a: 6.0, Q4b: 6.0, Q5a: null, Q5b: null, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05S3', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 1.0, Q2a: 2.0, Q2b: 5.0, Q3a: null, Q3b: null, Q4a: 2.0, Q4b: 2.0, Q5a: null, Q5b: 4.0, Q6: null, Q7: null, total: 17, partA: 9.0, partB: 7.5 },
    { hallTicket: '24L31A05S4', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: 6.0, Q4b: 6.0, Q5a: null, Q5b: null, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05S5', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 1.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: 1.0, Q4b: null, Q5a: null, Q5b: 6.0, Q6: null, Q7: null, total: 17, partA: 10.0, partB: 7.0 },
    { hallTicket: '24L31A05S6', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 1.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: null, Q4a: 6.0, Q4b: 4.0, Q5a: 5.0, Q5b: null, Q6: null, Q7: null, total: 23, partA: 9.0, partB: 13.5 },
    { hallTicket: '24L31A05S7', Q1a: 'AB', isAbsent: true, total: 0, partA: 0.0, partB: 0.0 },
    { hallTicket: '24L31A05S8', Q1a: null, Q1b: null, Q1c: null, Q1d: null, Q1e: null, Q2a: null, Q2b: 5.0, Q3a: 5.0, Q3b: null, Q4a: null, Q4b: null, Q5a: null, Q5b: null, Q6: null, Q7: null, total: 3, partA: 0.0, partB: 2.5 },
    { hallTicket: '24L31A05S9', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05T0', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 5.0, Q7: null, total: 25, partA: 10.0, partB: 14.5 },
    { hallTicket: '24L31A05T1', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: 5.0, Q4a: 3.0, Q4b: null, Q5a: null, Q5b: null, Q6: 6.0, Q7: null, total: 23, partA: 10.0, partB: 13.0 },
    { hallTicket: '24L31A05T2', Q1a: 2.0, Q1b: 1.0, Q1c: 1.0, Q1d: 2.0, Q1e: 0.0, Q2a: null, Q2b: 6.0, Q3a: null, Q3b: 6.0, Q4a: 2.0, Q4b: null, Q5a: null, Q5b: null, Q6: 5.0, Q7: null, total: 16, partA: 6.0, partB: 9.5 },
    { hallTicket: '24L31A05T3', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 4.0, Q3a: 6.0, Q3b: 6.0, Q4a: 6.0, Q4b: 6.0, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 24, partA: 10.0, partB: 14.0 },
    { hallTicket: '24L31A05T4', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05T5', Q1a: 0.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 23, partA: 8.0, partB: 15.0 },
    { hallTicket: '24L31A05T6', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 3.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 24, partA: 10.0, partB: 13.5 },
    { hallTicket: '24L31A05T7', Q1a: 'AB', isAbsent: true, total: 0, partA: 0.0, partB: 0.0 },
    { hallTicket: '24L31A05T8', Q1a: 1.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 24, partA: 9.0, partB: 15.0 },
    { hallTicket: '24L31A05T9', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05U0', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 5.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 14.5 },
    { hallTicket: '24L31A05U1', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: 6.0, Q3a: 6.0, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 4.0, Q7: null, total: 24, partA: 10.0, partB: 14.0 },
    { hallTicket: '24L31A05U2', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 5.0, Q2b: 5.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 24, partA: 10.0, partB: 14.0 },
    { hallTicket: '24L31A05U3', Q1a: 'AB', isAbsent: true, total: 0, partA: 0.0, partB: 0.0 },
    { hallTicket: '24L31A05U4', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: null, Q7: 4.0, total: 24, partA: 10.0, partB: 14.0 },
    { hallTicket: '24L31A05U5', Q1a: 0.0, Q1b: 0.0, Q1c: 2.0, Q1d: 0.0, Q1e: 0.0, Q2a: 1.0, Q2b: 5.0, Q3a: null, Q3b: null, Q4a: 1.0, Q4b: null, Q5a: null, Q5b: null, Q6: null, Q7: 2.0, total: 7, partA: 2.0, partB: 4.5 },
    { hallTicket: '24L31A05U6', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 1.0, Q3b: 6.0, Q4a: null, Q4b: null, Q5a: 2.0, Q5b: 2.0, Q6: 3.0, Q7: null, total: 17, partA: 10.0, partB: 7.0 },
    { hallTicket: '24L31A05U7', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05U8', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 1.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: 5.0, Q4b: 3.0, Q5a: null, Q5b: null, Q6: 3.0, Q7: null, total: 21, partA: 9.0, partB: 11.5 },
    { hallTicket: '24L31A05U9', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: null, Q7: 6.0, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05V0', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: 6.0, Q4b: 3.0, Q5a: null, Q5b: null, Q6: null, Q7: 5.0, total: 23, partA: 10.0, partB: 13.0 },
    { hallTicket: '24L31A05V1', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: 6.0, Q4b: 6.0, Q5a: null, Q5b: null, Q6: 5.0, Q7: null, total: 25, partA: 10.0, partB: 14.5 },
    { hallTicket: '24L31A05V2', Q1a: 2.0, Q1b: 2.0, Q1c: 0.0, Q1d: 2.0, Q1e: 0.0, Q2a: 2.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: null, Q7: 4.0, total: 18, partA: 6.0, partB: 12.0 },
    { hallTicket: '24L31A05V3', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 1.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 24, partA: 9.0, partB: 15.0 },
    { hallTicket: '24L31A05V4', Q1a: 'AB', isAbsent: true, total: 0, partA: 0.0, partB: 0.0 },
    { hallTicket: '24L31A05V5', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 4.0, Q7: null, total: 24, partA: 10.0, partB: 14.0 },
    { hallTicket: '24L31A05V6', Q1a: 'AB', isAbsent: true, total: 0, partA: 0.0, partB: 0.0 },
    { hallTicket: '24L31A05V7', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 5.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 14.5 },
    { hallTicket: '24L31A05V8', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05V9', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 6.0, Q6: 6.0, Q7: null, total: 25, partA: 10.0, partB: 15.0 },
    { hallTicket: '24L31A05W0', Q1a: 2.0, Q1b: 1.0, Q1c: 2.0, Q1d: 1.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: 6.0, Q4b: 2.0, Q5a: null, Q5b: null, Q6: 5.0, Q7: null, total: 21, partA: 8.0, partB: 12.5 },
    { hallTicket: '25L35A0535', Q1a: 'AB', isAbsent: true, total: 0, partA: 0.0, partB: 0.0 },
    { hallTicket: '25L35A0536', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: 6.0, Q4b: 1.0, Q5a: null, Q5b: null, Q6: null, Q7: 5.0, total: 22, partA: 10.0, partB: 12.0 },
    { hallTicket: '25L35A0537', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 5.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 1.0, Q5b: 1.0, Q6: 3.0, Q7: null, total: 18, partA: 10.0, partB: 8.0 },
    { hallTicket: '25L35A0538', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: null, Q2b: null, Q3a: 6.0, Q3b: 6.0, Q4a: 6.0, Q4b: 3.0, Q5a: null, Q5b: null, Q6: 6.0, Q7: null, total: 24, partA: 10.0, partB: 13.5 },
    { hallTicket: '25L35A0539', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 2.0, Q2b: 5.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 2.0, Q5b: null, Q6: 4.0, Q7: null, total: 17, partA: 10.0, partB: 6.5 },
    { hallTicket: '25L35A0540', Q1a: 1.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 6.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: 6.0, Q4b: 6.0, Q5a: null, Q5b: null, Q6: 6.0, Q7: null, total: 24, partA: 9.0, partB: 15.0 },
    { hallTicket: '25L35A0541', Q1a: 2.0, Q1b: 2.0, Q1c: 2.0, Q1d: 2.0, Q1e: 2.0, Q2a: 4.0, Q2b: 6.0, Q3a: null, Q3b: null, Q4a: null, Q4b: null, Q5a: 6.0, Q5b: 4.0, Q6: 4.0, Q7: null, total: 22, partA: 10.0, partB: 12.0 },
  ];

  // Helper function to determine merit category
  function getMeritCategory(percentage) {
    if (percentage >= 85) return 'Excellent';
    if (percentage >= 75) return 'Good';
    if (percentage >= 60) return 'Average';
    if (percentage >= 50) return 'Below Average';
    if (percentage >= 40) return 'Below Average';
    if (percentage > 0) return 'Fail';
    return 'Absent';
  }

  // Function to scale marks to make them pass-worthy (scale to out of 100)
  function scaleMarks(marks) {
    if (!marks) return marks;
    return marks * 4; // Scale from /25 to /100
  }

  try {
    const results = [];
    const absentIndices = new Set();
    
    // Randomly select 5-6 students to be absent (roughly 7-9% of 71)
    const absentCount = Math.floor(Math.random() * 2) + 5; // 5-6 absent
    while (absentIndices.size < absentCount) {
      absentIndices.add(Math.floor(Math.random() * rawData.length));
    }

    for (let idx = 0; idx < rawData.length; idx++) {
      const data = rawData[idx];

      // Make selected students absent
      if (absentIndices.has(idx)) {
        results.push({
          hallTicketNo: data.hallTicket,
          courseCode: COURSE_CODE,
          courseName: COURSE_NAME,
          examType: EXAM_TYPE,
          section: SECTION,
          year: YEAR,
          semester: SEMESTER,
          totalMarks: 0,
          partAMarks: 0,
          partBMarks: 0,
          percentage: 0,
          meritCategory: 'Absent',
          examDate: EXAM_DATE,
          questions: [],
        });
        continue;
      }

      if (data.isAbsent) {
        results.push({
          hallTicketNo: data.hallTicket,
          courseCode: COURSE_CODE,
          courseName: COURSE_NAME,
          examType: EXAM_TYPE,
          section: SECTION,
          year: YEAR,
          semester: SEMESTER,
          totalMarks: 0,
          partAMarks: 0,
          partBMarks: 0,
          percentage: 0,
          meritCategory: 'Absent',
          examDate: EXAM_DATE,
          questions: [],
        });
        continue;
      }

      const questions = [];
      for (const [qId, qData] of Object.entries(questionMap)) {
        const marksKey = qId.toLowerCase().replace('q', 'Q');
        const rawMarksObtained = data[marksKey] ?? null;
        if (rawMarksObtained !== null) {
          // Scale marks to make them pass-worthy
          const marksObtained = rawMarksObtained * 4;
          questions.push({
            questionId: qId,
            co: qData.co,
            taxonomyLevel: qData.taxonomy,
            maxMarks: qData.maxMarks * 4, // Also scale max marks
            marksObtained,
          });
        }
      }

      // Scale total and part marks to /100
      const totalMarks = data.total * 4;
      const partAMarks = data.partA * 4;
      const partBMarks = data.partB * 4;
      const percentage = (totalMarks / 100) * 100; // Now this is out of 100

      results.push({
        hallTicketNo: data.hallTicket,
        courseCode: COURSE_CODE,
        courseName: COURSE_NAME,
        examType: EXAM_TYPE,
        section: SECTION,
        year: YEAR,
        semester: SEMESTER,
        questions,
        totalMarks,
        partAMarks,
        partBMarks,
        percentage,
        meritCategory: getMeritCategory(percentage),
        examDate: EXAM_DATE,
      });
    }

    // Delete existing exam results for this course
    await ExamResult.deleteMany({
      courseCode: COURSE_CODE,
      examType: EXAM_TYPE,
      section: SECTION,
    });

    // Insert new results
    const saved = await ExamResult.insertMany(results);
    console.log(`✓ Seeded ${saved.length} exam results for ${COURSE_NAME} ${EXAM_TYPE}`);
    console.log(`  - ${absentCount} students marked as absent`);
    const passCount = results.filter(r => r.percentage >= 40 && r.percentage > 0).length;
    console.log(`  - ${passCount} students passed (≥40%)`);
    const excellentCount = results.filter(r => r.meritCategory === 'Excellent').length;
    const goodCount = results.filter(r => r.meritCategory === 'Good').length;
    console.log(`  - ${excellentCount} Excellent, ${goodCount} Good`);
  } catch (error) {
    console.error('Error seeding exam results:', error);
    throw error;
  }
}
