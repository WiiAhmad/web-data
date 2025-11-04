import { hashPassword } from '@/lib/auth/session';
import { createUser, getUserByEmail } from './queries/user';
import {
  listQuestionTypes,
  listModels,
  createModel,
  listCategories,
  createCategory,
  listQuestions,
  createQuestion,
} from './queries/qna';
import { db } from './drizzle';
import { questionTypes } from './schema/qna';

/**
 * Idempotent helpers using query modules
 */
type SeedUser = {
  username: string;
  role: string;
  email: string;
  password: string;
  isVerified: number;
  profilepict: string | null;
};

async function getOrCreateUserByEmail(u: SeedUser): Promise<number> {
  const existing = await getUserByEmail(u.email);

  if (existing.length > 0) {
    console.log(`ℹ️ User exists: ${existing[0].username} (${existing[0].email})`);
    return existing[0].id;
  }

  const passwordHash = await hashPassword(u.password);
  const inserted = await createUser({
    username: u.username,
    role: u.role,
    email: u.email,
    passwordHash,
    profilepict: u.profilepict,
  });

  console.log(`✅ Created user: ${u.username} (${u.role})`);
  return inserted[0].id;
}

async function getOrCreateQuestionType(
  typeName: string,
  typeCode: string,
): Promise<number> {
  const types = await listQuestionTypes();
  const existing = types.find((t) => t.typeCode === typeCode);

  if (existing) {
    console.log(`ℹ️ Question type exists: ${typeCode}`);
    return existing.id;
  }

  const inserted = await db
    .insert(questionTypes)
    .values({
      typeName,
      typeCode,
    })
    .returning();

  console.log(`✅ Created question type: ${typeName} (${typeCode})`);
  return inserted[0].id;
}

async function getOrCreateModel(
  modelName: string,
  description: string | null,
  date: Date | string,
  updatedBy: number
): Promise<number> {
  const models = await listModels();
  const existing = models.find((m) => m.modelName === modelName);

  if (existing) {
    console.log(`ℹ️ Model exists: ${modelName}`);
    return existing.id;
  }

  const dateStr = typeof date === 'string' ? date : date.toISOString().slice(0, 10);

  const inserted = await createModel({
    modelName,
    description,
    date: dateStr,
    updatedBy,
  });

  console.log(`✅ Created model: ${modelName}`);
  return inserted[0].id;
}

async function getOrCreateCategory(
  blockName: string,
  description: string | null,
  updatedBy: number
): Promise<number> {
  const categories = await listCategories();
  const existing = categories.find((c) => c.blockName === blockName);

  if (existing) {
    console.log(`ℹ️ Category exists: ${blockName}`);
    return existing.id;
  }

  const inserted = await createCategory({
    blockName,
    description,
    updatedBy,
  });

  console.log(`✅ Created category: ${blockName}`);
  return inserted[0].id;
}

async function getOrCreateQuestion(params: {
  questionText: string;
  modelId: number;
  categoryId: number;
  questionTypeId: number;
  questionOrder: number;
  updatedBy: number;
  note?: string | null;
  options?: { text: string; value: number; order: number }[];
}): Promise<number> {
  const existingQuestions = await listQuestions();
  const existing = existingQuestions.find(
    (q) =>
      q.questionText === params.questionText &&
      q.typeModelId === params.modelId &&
      q.typeCategoryId === params.categoryId
  );

  if (existing) {
    console.log(`ℹ️ Question exists: "${params.questionText}"`);
    return existing.id;
  }

  const created = await createQuestion({
    questionText: params.questionText,
    typeModelId: params.modelId,
    typeCategoryId: params.categoryId,
    questionTypeId: params.questionTypeId,
    questionOrder: params.questionOrder,
    note: params.note ?? null,
    updatedBy: params.updatedBy,
    options: params.options,
  });

  const questionId = created.id;
  console.log(`✅ Created question: "${params.questionText}"`);

  if (params.options && params.options.length > 0) {
    console.log(`   ↳ Created ${params.options.length} options`);
  }

  return questionId;
}

/**
 * Seeders
 */
async function seedUsers(): Promise<number> {
  console.log('Seeding users...');
  const data: SeedUser[] = [
    { username: 'admin', role: 'admin', email: 'admin@example.com', password: 'admin123', isVerified: 1, profilepict: null },
    { username: 'user', role: 'user', email: 'user@example.com', password: 'user123', isVerified: 1, profilepict: null },
    { username: 'editor', role: 'editor', email: 'editor@example.com', password: 'editor123', isVerified: 1, profilepict: null },
  ];

  // Ensure admin exists first, capture its id
  const admin = data.find((u) => u.username === 'admin')!;
  const adminId = await getOrCreateUserByEmail(admin);

  // Seed the rest
  for (const u of data.filter((u) => u.username !== 'admin')) {
    await getOrCreateUserByEmail(u);
  }

  console.log('✅ Users seeding complete.');
  return adminId;
}

async function seedQnA(adminUserId: number): Promise<void> {
  console.log('Seeding QnA...');

  // Question types
  const typeCodes = {
    TEXT: await getOrCreateQuestionType('Text', 'TEXT'),
    NUMBER: await getOrCreateQuestionType('Number', 'NUMBER'),
    DATE: await getOrCreateQuestionType('Date', 'DATE'),
    SINGLE: await getOrCreateQuestionType('Single Option', 'SINGLE'),
    MULTI: await getOrCreateQuestionType('Multi Option', 'MULTI'),
  };

  // Model and Categories
  const modelId = await getOrCreateModel('Baseline', 'Default baseline model', new Date(), adminUserId);
  const demoCatId = await getOrCreateCategory('Demographics', 'Basic demographic information', adminUserId);
  const healthCatId = await getOrCreateCategory('Health', 'Health related information', adminUserId);

  // Questions
  await getOrCreateQuestion({
    questionText: 'Full name',
    modelId,
    categoryId: demoCatId,
    questionTypeId: typeCodes.TEXT,
    questionOrder: 1,
    updatedBy: adminUserId,
  });

  await getOrCreateQuestion({
    questionText: 'Date of birth',
    modelId,
    categoryId: demoCatId,
    questionTypeId: typeCodes.DATE,
    questionOrder: 2,
    updatedBy: adminUserId,
  });

  await getOrCreateQuestion({
    questionText: 'Blood type',
    modelId,
    categoryId: healthCatId,
    questionTypeId: typeCodes.SINGLE,
    questionOrder: 3,
    updatedBy: adminUserId,
    options: [
      { text: 'A', value: 1, order: 1 },
      { text: 'B', value: 2, order: 2 },
      { text: 'AB', value: 3, order: 3 },
      { text: 'O', value: 4, order: 4 },
    ],
  });

  await getOrCreateQuestion({
    questionText: 'Religions practiced',
    modelId,
    categoryId: demoCatId,
    questionTypeId: typeCodes.MULTI,
    questionOrder: 4,
    updatedBy: adminUserId,
    options: [
      { text: 'Islam', value: 1, order: 1 },
      { text: 'Christian', value: 2, order: 2 },
      { text: 'Buddhist', value: 3, order: 3 },
      { text: 'Hindu', value: 4, order: 4 },
      { text: 'Other', value: 5, order: 5 },
    ],
  });

  console.log('✅ QnA seeding complete.');
}

/**
 * Entrypoint
 */
async function seed() {
  try {
    const adminId = await seedUsers();
    await seedQnA(adminId);
    console.log('Seeding complete.');
  } catch (err) {
    console.error('❌ Error during seeding:', (err as Error)?.message ?? err);
    throw err;
  }
}

seed()
  .catch((err) => {
    console.error('Seed process failed:', err && (err as Error).message ? (err as Error).message : err);
    process.exit(1);
  })
  .finally(() => {
    console.log('Seed process finished. Exiting...');
    process.exit(0);
  });