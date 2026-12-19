const ROLL_NUMBER = /^AM\.EN\.U4(EEE|ELC)(\d{2})(\d{3})$/i;

export const normalizeRollNumber = (value = '') => value.trim().toUpperCase();

export const parseRollNumber = (value) => {
  const rollNumber = normalizeRollNumber(value);
  const match = rollNumber.match(ROLL_NUMBER);
  if (!match) return null;
  return {
    rollNumber,
    department: match[1].toUpperCase(),
    batchYear: 2000 + Number(match[2]),
    serial: Number(match[3]),
  };
};

export const isValidRollNumber = (value) => Boolean(parseRollNumber(value));
