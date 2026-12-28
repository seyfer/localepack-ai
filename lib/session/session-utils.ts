import { v4 as uuidv4, validate as uuidValidate } from "uuid";

export const generateSessionId = (): string => uuidv4();

export const isValidSessionId = (id: string): boolean => uuidValidate(id);
