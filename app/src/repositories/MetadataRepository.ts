import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/database';
import type { MetadataCategory, IMetadataRepository } from '../types';
import { DEFAULT_CATEGORIES } from '../types';

export class MetadataRepository implements IMetadataRepository {
  async getCategories(): Promise<MetadataCategory[]> {
    const categories = await db.metadataCategories.orderBy('order').toArray();
    return categories;
  }

  async getCategory(id: string): Promise<MetadataCategory | null> {
    const category = await db.metadataCategories.get(id);
    return category || null;
  }

  async createCategory(category: Omit<MetadataCategory, 'id'>): Promise<MetadataCategory> {
    const newCategory: MetadataCategory = {
      ...category,
      id: uuidv4(),
    };

    await db.metadataCategories.add(newCategory);
    return newCategory;
  }

  async updateCategory(id: string, categoryUpdate: Partial<MetadataCategory>): Promise<MetadataCategory> {
    const existingCategory = await db.metadataCategories.get(id);
    if (!existingCategory) {
      throw new Error(`MetadataCategory with id ${id} not found`);
    }

    const updatedCategory: MetadataCategory = {
      ...existingCategory,
      ...categoryUpdate,
      id, // IDは変更不可
    };

    await db.metadataCategories.put(updatedCategory);
    return updatedCategory;
  }

  async deleteCategory(id: string): Promise<void> {
    await db.metadataCategories.delete(id);
  }

  async resetToDefaults(): Promise<void> {
    // すべてのカテゴリを削除
    await db.metadataCategories.clear();

    // デフォルトカテゴリを再度追加
    await db.metadataCategories.bulkAdd(DEFAULT_CATEGORIES);
  }
}

// シングルトンインスタンスをエクスポート
export const metadataRepository = new MetadataRepository();
