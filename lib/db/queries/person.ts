import { and, eq, isNull, not } from 'drizzle-orm';
import { db } from '../drizzle';
import { persons, NewPerson} from '../schema/person';

// Person Management
export const createPerson = async (data: NewPerson) => {
  return await db.insert(persons).values(data).returning();
};

export const getPerson = async (id: number) => {
  return await db
    .select()
    .from(persons)
    .where(and(eq(persons.id, id), isNull(persons.deletedAt)))
    .limit(1);
};

export const listPersons = async () => {
  return await db
    .select()
    .from(persons)
    .where(isNull(persons.deletedAt));
};

export const updatePerson = async (
  id: number,
  data: Partial<Omit<NewPerson, 'createdAt' | 'deletedAt'>>
) => {
  return await db
    .update(persons)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(persons.id, id))
    .returning();
};

export const deletePerson = async (id: number) => {
  return await db
    .update(persons)
    .set({ deletedAt: new Date() })
    .where(eq(persons.id, id));
};

export const listPersonDeleted = async () => {
  return await db
    .select()
    .from(persons)
    .where(not(isNull(persons.deletedAt)));
};  
