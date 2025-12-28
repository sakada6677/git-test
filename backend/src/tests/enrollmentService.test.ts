import { overlaps } from '../services/enrollmentService';

describe('time overlap helper', () => {

  it('detects overlap when times intersect', () => {
    expect(overlaps('09:00', '10:00', '09:30', '10:30')).toBe(true);
  });

  it('allows back-to-back schedules', () => {
    expect(overlaps('09:00', '10:00', '10:00', '11:00')).toBe(false);
  });
});
