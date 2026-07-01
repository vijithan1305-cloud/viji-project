import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, files, InsertFile, favoriteLocations, InsertFavoriteLocation } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// File storage queries
export async function createFile(file: InsertFile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(files).values(file);
}

export async function getUserFiles(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(files)
    .where(eq(files.userId, userId))
    .orderBy(desc(files.createdAt));
}

export async function deleteFile(fileId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const file = await db.select().from(files).where(eq(files.id, fileId)).limit(1);
  if (!file[0] || file[0].userId !== userId) {
    throw new Error("Unauthorized");
  }
  
  return await db.delete(files).where(eq(files.id, fileId));
}

// Favorite locations queries
export async function createFavoriteLocation(location: InsertFavoriteLocation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(favoriteLocations).values(location);
}

export async function getUserFavoriteLocations(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(favoriteLocations)
    .where(eq(favoriteLocations.userId, userId))
    .orderBy(desc(favoriteLocations.createdAt));
}

export async function deleteFavoriteLocation(locationId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const location = await db.select().from(favoriteLocations).where(eq(favoriteLocations.id, locationId)).limit(1);
  if (!location[0] || location[0].userId !== userId) {
    throw new Error("Unauthorized");
  }
  
  return await db.delete(favoriteLocations).where(eq(favoriteLocations.id, locationId));
}
