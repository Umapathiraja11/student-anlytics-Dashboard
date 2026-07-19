import { Room } from '../models/Room.js';

/** Fixed campus inventory: 2 labs + 16 lecture rooms = 18 */
export const EIGHTEEN_ROOMS = [
  { building: 'Tech Block', roomNumber: 'OS-LAB', capacity: 45 },
  { building: 'Tech Block', roomNumber: 'DBMS-LAB', capacity: 45 },
  ...Array.from({ length: 16 }, (_, i) => ({
    building: 'Academic Block',
    roomNumber: `R-${101 + i}`,
    capacity: 60,
  })),
];

export function roomKey(building, roomNumber) {
  return `${building}|${roomNumber}`;
}

/** Upsert all 18 rooms (safe to call on every startup). */
export async function ensureEighteenRooms() {
  for (const r of EIGHTEEN_ROOMS) {
    await Room.updateOne(
      { building: r.building, roomNumber: r.roomNumber },
      {
        $set: {
          building: r.building,
          roomNumber: r.roomNumber,
          capacity: r.capacity,
        },
      },
      { upsert: true }
    );
  }
}
