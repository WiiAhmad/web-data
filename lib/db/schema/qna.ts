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
import { persons } from './person';
import { create } from 'domain';

export const Models = pgTable('type_models', {
  id: serial('id').primaryKey(),
  modelName: varchar('model_name', { length: 100 }).notNull().unique(),
  description: text('description'),
  date: date('date').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  updatedBy: integer('updated_by')
    .notNull()
    .references(() => users.id),
  deletedAt: timestamp('deleted_at'),
});
export type NewTypeModel = typeof Models.$inferInsert;

export const Categories = pgTable('type_categories', {
  id: serial('id').primaryKey(),
  blockName: varchar('block_name', { length: 100 }).notNull().unique(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  updatedBy: integer('updated_by')
    .notNull()
    .references(() => users.id),
  deletedAt: timestamp('deleted_at'),
});
export type NewTypeCategory = typeof Categories.$inferInsert;

export const questions = pgTable('questions', {
  id: serial('id').primaryKey(),
  questionText: text('question_text').notNull(),
  typeModelId: integer('type_model_id')
    .notNull()
    .references(() => Models.id),
  typeCategoryId: integer('type_category_id')
    .notNull()
    .references(() => Categories.id),
  questionTypeId: integer('question_type_id')
    .notNull()
    .references(() => questionTypes.id),
  questionOrder: integer('question_order').notNull(),
  note: text('note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  updatedBy: integer('updated_by')
    .notNull()
    .references(() => users.id),
  deletedAt: timestamp('deleted_at'),
});
export type NewQuestion = typeof questions.$inferInsert;

export const questionTypes = pgTable('question_types', {
  id: serial('id').primaryKey(),
  typeName: varchar('type_name', { length: 50 }).notNull().unique(),
  typeCode: varchar('type_code', { length: 20 }).notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
});
export type NewQuestionType = typeof questionTypes.$inferInsert;

export const questionOptions = pgTable('question_options', {
  id: serial('id').primaryKey(),
  questionId: integer('question_id')
    .notNull()
    .references(() => questions.id),
  optionText: text('option_text').notNull(),
  optionValue: integer('option_value').notNull(),
  optionOrder: integer('option_order').notNull(),
});
export type NewQuestionOption = typeof questionOptions.$inferInsert;

export const answers = pgTable('answers', {
  id: serial('id').primaryKey(),
  idPerson: integer('id_person')
    .notNull()
    .references(() => persons.id),
  questionId: integer('question_id')
    .notNull()
    .references(() => questions.id),
  textAnswer: text('text_answer'),
  numericAnswer: integer('numeric_answer'),
  dateAnswer: date('date_answer'),
  optionAnswer: integer('option_answer'), // for how many option selected to options
  note: text('note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
});
export type NewAnswer = typeof answers.$inferInsert;

export const answerMultiOptions = pgTable('answer_multi_options', {
  id: serial('id').primaryKey(),
  answerId: integer('answer_id')
    .notNull()
    .references(() => answers.id),
  optionId: integer('option_id')
    .notNull()
    .references(() => questionOptions.id),
  textAnswer: text('text_answer'), //multi option text answer
  numericAnswer: integer('numeric_answer'),
});
export type NewAnswerMultiOption = typeof answerMultiOptions.$inferInsert;

export const answerRelations = relations(answers, ({ one }) => ({
  person: one(persons, {
    fields: [answers.idPerson],
    references: [persons.id],
  }),
  question: one(questions, {
    fields: [answers.questionId],
    references: [questions.id],
  })
}));

export const questionOptionRelations = relations(questionOptions, ({ one }) => ({
  question: one(questions, {
    fields: [questionOptions.questionId],
    references: [questions.id],
  }),
}));

export const questionRelations = relations(questions, ({ one }) => ({
  typeModel: one(Models, {
    fields: [questions.typeModelId],
    references: [Models.id],
  }),
  typeCategory: one(Categories, {
    fields: [questions.typeCategoryId],
    references: [Categories.id],
  }),
  questionType: one(questionTypes, {
    fields: [questions.questionTypeId],
    references: [questionTypes.id],
  })
}));

export const ModelRelations = relations(Models, ({ many }) => ({
    questions: many(questions),
}));

export const CategoryRelations = relations(Categories, ({ many }) => ({
    questions: many(questions),
}));

export const questionTypeRelations = relations(questionTypes, ({ many }) => ({
    questions: many(questions),
}));

export const answerMultiOptionRelations = relations(answerMultiOptions, ({ one }) => ({
  answer: one(answers, {
    fields: [answerMultiOptions.answerId],
    references: [answers.id],
  }),
  option: one(questionOptions, {
    fields: [answerMultiOptions.optionId],
    references: [questionOptions.id],
  }),
}));

export const answerMultiOptionAnswerRelations = relations(answers, ({ many }) => ({
  multiOptions: many(answerMultiOptions),
}));