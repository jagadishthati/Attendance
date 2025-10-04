import { promises as fs } from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

/**
 * Read JSON file and return parsed data
 */
export async function readJSONFile<T>(filePath: string): Promise<T[]> {
  try {
    const fullPath = path.join(DATA_DIR, filePath);
    const data = await fs.readFile(fullPath, 'utf-8');
    return JSON.parse(data) as T[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      // File doesn't exist, return empty array
      return [];
    }
    throw new Error(`Failed to read JSON file ${filePath}: ${(error as Error).message}`);
  }
}

/**
 * Write data to JSON file
 */
export async function writeJSONFile<T>(filePath: string, data: T[]): Promise<void> {
  try {
    const fullPath = path.join(DATA_DIR, filePath);
    
    // Ensure directory exists
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    
    // Write formatted JSON
    await fs.writeFile(fullPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    throw new Error(`Failed to write JSON file ${filePath}: ${(error as Error).message}`);
  }
}

/**
 * Append new item to JSON file
 */
export async function appendToJSONFile<T extends { id: string }>(
  filePath: string, 
  newData: T
): Promise<void> {
  try {
    const existingData = await readJSONFile<T>(filePath);
    const updatedData = [...existingData, newData];
    await writeJSONFile(filePath, updatedData);
  } catch (error) {
    throw new Error(`Failed to append to JSON file ${filePath}: ${(error as Error).message}`);
  }
}

/**
 * Append multiple items to JSON file
 */
export async function appendMultipleToJSONFile<T extends { id: string }>(
  filePath: string, 
  newData: T[]
): Promise<void> {
  try {
    const existingData = await readJSONFile<T>(filePath);
    const updatedData = [...existingData, ...newData];
    await writeJSONFile(filePath, updatedData);
  } catch (error) {
    throw new Error(`Failed to append multiple items to JSON file ${filePath}: ${(error as Error).message}`);
  }
}

/**
 * Update item in JSON file by ID
 */
export async function updateJSONFile<T extends { id: string }>(
  filePath: string,
  id: string,
  updateData: Partial<T>
): Promise<void> {
  try {
    const existingData = await readJSONFile<T>(filePath);
    const itemIndex = existingData.findIndex(item => item.id === id);
    
    if (itemIndex === -1) {
      throw new Error(`Item with id ${id} not found in ${filePath}`);
    }
    
    existingData[itemIndex] = { ...existingData[itemIndex], ...updateData };
    await writeJSONFile(filePath, existingData);
  } catch (error) {
    throw new Error(`Failed to update JSON file ${filePath}: ${(error as Error).message}`);
  }
}

/**
 * Delete item from JSON file by ID
 */
export async function deleteFromJSONFile<T extends { id: string }>(
  filePath: string,
  id: string
): Promise<void> {
  try {
    const existingData = await readJSONFile<T>(filePath);
    const updatedData = existingData.filter(item => item.id !== id);
    
    if (updatedData.length === existingData.length) {
      throw new Error(`Item with id ${id} not found in ${filePath}`);
    }
    
    await writeJSONFile(filePath, updatedData);
  } catch (error) {
    throw new Error(`Failed to delete from JSON file ${filePath}: ${(error as Error).message}`);
  }
}

/**
 * Find item by ID in JSON file
 */
export async function findByIdInJSONFile<T extends { id: string }>(
  filePath: string,
  id: string
): Promise<T | null> {
  try {
    const data = await readJSONFile<T>(filePath);
    return data.find(item => item.id === id) || null;
  } catch (error) {
    throw new Error(`Failed to find item in JSON file ${filePath}: ${(error as Error).message}`);
  }
}

/**
 * Filter items in JSON file by criteria
 */
export async function filterJSONFile<T>(
  filePath: string,
  filterFn: (item: T) => boolean
): Promise<T[]> {
  try {
    const data = await readJSONFile<T>(filePath);
    return data.filter(filterFn);
  } catch (error) {
    throw new Error(`Failed to filter JSON file ${filePath}: ${(error as Error).message}`);
  }
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}