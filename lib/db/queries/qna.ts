import { and, eq, isNull } from 'drizzle-orm';
import { db } from '../drizzle';
import {
  questions,
  answers,
  questionOptions,
  Models,
  Categories,
  questionTypes,
  answerMultiOptions,
  NewQuestion,
  NewAnswer,
  NewTypeModel,
  NewTypeCategory,
  NewQuestionType,
  NewQuestionOption,
  NewAnswerMultiOption,
} from '../schema/qna';

/**
 * Questions CRUD
 */
export const createQuestion = async (
  data: Omit<NewQuestion, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'> & {
    options?: { text: string; value: number; order: number }[];
  }
) => {
  const { options, ...questionData } = data;
  const question = await db.insert(questions).values(questionData).returning();

  if (options && options.length > 0) {
    await db.insert(questionOptions).values(
      options.map((opt) => ({
        questionId: question[0].id,
        optionText: opt.text,
        optionValue: opt.value,
        optionOrder: opt.order,
      }))
    );
  }

  return question[0];
};

export const getQuestion = async (id: number) => {
  return await db
    .select()
    .from(questions)
    .where(and(eq(questions.id, id), isNull(questions.deletedAt)))
    .leftJoin(Models, eq(questions.typeModelId, Models.id))
    .leftJoin(Categories, eq(questions.typeCategoryId, Categories.id))
    .leftJoin(questionTypes, eq(questions.questionTypeId, questionTypes.id))
    .leftJoin(questionOptions, eq(questionOptions.questionId, questions.id))
    .limit(1);
};

export const listQuestions = async () => {
  return await db.select().from(questions).where(isNull(questions.deletedAt));
};

export const updateQuestion = async (
  id: number,
  data: Partial<Omit<NewQuestion, 'id' | 'createdAt' | 'deletedAt'>>
) => {
  return await db
    .update(questions)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(questions.id, id))
    .returning();
};

export const deleteQuestion = async (id: number) => {
  return await db
    .update(questions)
    .set({ deletedAt: new Date() })
    .where(eq(questions.id, id));
};

/**
 * Models CRUD (type_models)
 */
export const createModel = async (
  data: Omit<NewTypeModel, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
) => {
  return await db.insert(Models).values(data).returning();
};

export const getModel = async (id: number) => {
  return await db
    .select()
    .from(Models)
    .where(and(eq(Models.id, id), isNull(Models.deletedAt)))
    .limit(1);
};

export const listModels = async () => {
  return await db.select().from(Models).where(isNull(Models.deletedAt));
};

export const updateModel = async (
  id: number,
  data: Partial<Omit<NewTypeModel, 'id' | 'createdAt' | 'deletedAt'>>
) => {
  return await db
    .update(Models)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(Models.id, id))
    .returning();
};

export const deleteModel = async (id: number) => {
  return await db
    .update(Models)
    .set({ deletedAt: new Date() })
    .where(eq(Models.id, id));
};

/**
 * Categories CRUD (type_categories)
 */
export const createCategory = async (
  data: Omit<NewTypeCategory, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
) => {
  return await db.insert(Categories).values(data).returning();
};

export const getCategory = async (id: number) => {
  return await db
    .select()
    .from(Categories)
    .where(and(eq(Categories.id, id), isNull(Categories.deletedAt)))
    .limit(1);
};

export const listCategories = async () => {
  return await db.select().from(Categories).where(isNull(Categories.deletedAt));
};

export const updateCategory = async (
  id: number,
  data: Partial<Omit<NewTypeCategory, 'id' | 'createdAt' | 'deletedAt'>>
) => {
  return await db
    .update(Categories)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(Categories.id, id))
    .returning();
};

export const deleteCategory = async (id: number) => {
  return await db
    .update(Categories)
    .set({ deletedAt: new Date() })
    .where(eq(Categories.id, id));
};

/**
 * Question Types CRUD (question_types)
 */
// export const createQuestionType = async (
//   data: Omit<NewQuestionType, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
// ) => {
//   return await db.insert(questionTypes).values(data).returning();
// };

// export const getQuestionType = async (id: number) => {
//   return await db
//     .select()
//     .from(questionTypes)
//     .where(and(eq(questionTypes.id, id), isNull(questionTypes.deletedAt)))
//     .limit(1);
// };

export const listQuestionTypes = async () => {
  return await db
    .select()
    .from(questionTypes)
    .where(isNull(questionTypes.deletedAt));
};

// export const updateQuestionType = async (
//   id: number,
//   data: Partial<Omit<NewQuestionType, 'id' | 'createdAt' | 'deletedAt'>>
// ) => {
//   return await db
//     .update(questionTypes)
//     .set({ ...data, updatedAt: new Date() })
//     .where(eq(questionTypes.id, id))
//     .returning();
// };

// export const deleteQuestionType = async (id: number) => {
//   return await db
//     .update(questionTypes)
//     .set({ deletedAt: new Date() })
//     .where(eq(questionTypes.id, id));
// };

/**
 * Question Options CRUD (question_options)
 */
export const createQuestionOption = async (
  data: Omit<NewQuestionOption, 'id'>
) => {
  return await db.insert(questionOptions).values(data).returning();
};

export const getQuestionOption = async (id: number) => {
  return await db
    .select()
    .from(questionOptions)
    .where(eq(questionOptions.id, id))
    .limit(1);
};

export const listQuestionOptionsByQuestion = async (questionId: number) => {
  return await db
    .select()
    .from(questionOptions)
    .where(eq(questionOptions.questionId, questionId));
};

export const updateQuestionOption = async (
  id: number,
  data: Partial<Omit<NewQuestionOption, 'id'>>
) => {
  return await db
    .update(questionOptions)
    .set(data)
    .where(eq(questionOptions.id, id))
    .returning();
};

export const deleteQuestionOption = async (id: number) => {
  // question_options has no deletedAt; perform hard delete
  return await db.delete(questionOptions).where(eq(questionOptions.id, id));
};

/**
 * Answers CRUD (answers)
 */
export const createAnswer = async (
  data: Omit<NewAnswer, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
) => {
  return await db.insert(answers).values(data).returning();
};

export const getAnswer = async (id: number) => {
  return await db
    .select()
    .from(answers)
    .where(and(eq(answers.id, id), isNull(answers.deletedAt)))
    .limit(1);
};

export const listAnswers = async () => {
  return await db.select().from(answers).where(isNull(answers.deletedAt));
};

export const updateAnswer = async (
  id: number,
  data: Partial<Omit<NewAnswer, 'id' | 'createdAt' | 'deletedAt'>>
) => {
  return await db
    .update(answers)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(answers.id, id))
    .returning();
};

export const deleteAnswer = async (id: number) => {
  return await db
    .update(answers)
    .set({ deletedAt: new Date() })
    .where(eq(answers.id, id));
};

/**
 * Answer Multi Options CRUD (answer_multi_options)
 */
export const createAnswerMultiOption = async (
  data: Omit<NewAnswerMultiOption, 'id'>
) => {
  return await db.insert(answerMultiOptions).values(data).returning();
};

export const getAnswerMultiOption = async (id: number) => {
  return await db
    .select()
    .from(answerMultiOptions)
    .where(eq(answerMultiOptions.id, id))
    .limit(1);
};

export const listAnswerMultiOptionsByAnswer = async (answerId: number) => {
  return await db
    .select()
    .from(answerMultiOptions)
    .where(eq(answerMultiOptions.answerId, answerId));
};

export const updateAnswerMultiOption = async (
  id: number,
  data: Partial<Omit<NewAnswerMultiOption, 'id'>>
) => {
  return await db
    .update(answerMultiOptions)
    .set(data)
    .where(eq(answerMultiOptions.id, id))
    .returning();
};

export const deleteAnswerMultiOption = async (id: number) => {
  // answer_multi_options has no deletedAt; perform hard delete
  return await db
    .delete(answerMultiOptions)
    .where(eq(answerMultiOptions.id, id));
};