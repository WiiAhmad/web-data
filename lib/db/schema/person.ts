import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  date,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './user';

export const persons = pgTable('persons', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  bordDate: timestamp('bord_date').notNull(),
  bornPlace: varchar('born_place', { length: 100 }).notNull(),
  address: text('address').notNull(),
  bloodType: varchar('blood_type', { length: 3 }).notNull(),
  religion: varchar('religion', { length: 50 }).notNull(),
  profilepict: varchar('profilepict', { length: 255 }),
  rt: integer('rt').notNull(),
  rw: integer('rw').notNull(),
  kelurahan: varchar('kelurahan', { length: 100 }).notNull(),
  kecamatan: varchar('kecamatan', { length: 100 }).notNull(),
  city: varchar('city', { length: 100 }).notNull(),
  province: varchar('province', { length: 100 }).notNull(),
  postalCode: varchar('postal_code', { length: 20 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  updatedBy: integer('updated_by')
    .notNull()
    .references(() => users.id),
  deletedAt: timestamp('deleted_at'),
});

export type NewPerson = typeof persons.$inferInsert;

export const personRelations = relations(persons, ({ one }) => ({
  updatedByUser: one(users, {
    fields: [persons.updatedBy],
    references: [users.id],
  }),
}));