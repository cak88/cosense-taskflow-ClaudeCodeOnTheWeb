import { db } from './database';
import { DEFAULT_CATEGORIES } from '../types';

/**
 * データベースにデフォルトのメタデータカテゴリをシード
 */
export async function seedDefaultCategories(): Promise<void> {
  try {
    const existingCategories = await db.metadataCategories.count();

    // すでにカテゴリが存在する場合はスキップ
    if (existingCategories > 0) {
      console.log('Metadata categories already seeded');
      return;
    }

    // デフォルトカテゴリを挿入
    await db.metadataCategories.bulkAdd(DEFAULT_CATEGORIES);
    console.log('Default metadata categories seeded successfully');
  } catch (error) {
    console.error('Error seeding default categories:', error);
    throw error;
  }
}

/**
 * すべてのデータをクリアしてデフォルトカテゴリを再シード
 */
export async function resetDatabase(): Promise<void> {
  try {
    await db.tasks.clear();
    await db.metadataCategories.clear();
    await seedDefaultCategories();
    console.log('Database reset successfully');
  } catch (error) {
    console.error('Error resetting database:', error);
    throw error;
  }
}

/**
 * アプリケーション初期化時にデータベースをセットアップ
 */
export async function initializeDatabase(): Promise<void> {
  try {
    await seedDefaultCategories();
    console.log('Database initialized');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}
