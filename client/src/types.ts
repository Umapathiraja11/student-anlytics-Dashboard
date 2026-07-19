export type AvailableSlot = {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
};

export type Faculty = {
  _id: string;
  name: string;
  employeeId: string;
  department: string;
  expertise: string[];
  availableSlots: AvailableSlot[];
};

export type Room = {
  _id: string;
  roomNumber: string;
  capacity: number;
  building: string;
};

export type Course = {
  _id: string;
  courseName: string;
  courseCode: string;
  yearSemester: string;
  studentCount: number;
};

export type Schedule = {
  _id: string;
  faculty: Faculty;
  room: Room;
  course: Course;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
};

export type ConflictResponse = {
  conflict: boolean;
  rule?: string;
  message?: string;
  details?: Record<string, unknown>;
};

export type SlotSuggestion = {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  room: string;
  roomLabel: string;
};

export type RoomUtilRow = {
  name: string;
  sessions: number;
  capacity: number;
};
