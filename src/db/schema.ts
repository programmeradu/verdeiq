import { sqliteTable, integer, text, real } from 'drizzle-orm/sqlite-core';

export const sustainabilityMetrics = sqliteTable('sustainability_metrics', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  metricType: text('metric_type').notNull(),
  value: real('value').notNull(),
  unit: text('unit').notNull(),
  trend: text('trend').notNull(),
  trendValue: real('trend_value').notNull(),
  color: text('color').notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

export const emissionsHistory = sqliteTable('emissions_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  month: text('month').notNull(),
  value: real('value').notNull(),
  emissions: real('emissions').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});

export const greenActions = sqliteTable('green_actions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  impact: text('impact').notNull(),
  credits: integer('credits').notNull(),
  orderIndex: integer('order_index').notNull(),
});

export const userProgress = sqliteTable('user_progress', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().unique(),
  greenCredits: integer('green_credits').notNull().default(0),
  leaderboardRank: integer('leaderboard_rank').notNull(),
  completedActionIds: text('completed_action_ids').notNull().default('[]'),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

export const leaderboard = sqliteTable('leaderboard', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  companyName: text('company_name').notNull(),
  credits: integer('credits').notNull(),
  rank: integer('rank').notNull(),
  isDemoUser: integer('is_demo_user').notNull().default(0),
});

// CONSOLIDATED USER TABLE - Merged better-auth + custom fields
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .$defaultFn(() => false)
    .notNull(),
  image: text("image"),
  // Custom business fields from old "users" table
  companyName: text('company_name'),
  companyIndustry: text('company_industry'),
  teamSize: text('team_size'),
  sustainabilityGoals: text('sustainability_goals'),
  totalCredits: integer('total_credits').notNull().default(0),
  onboardingCompleted: integer('onboarding_completed', { mode: 'boolean' }).notNull().default(false),
  // Location and currency preferences
  preferredCurrency: text('preferred_currency'),
  countryCode: text('country_code'),
  timezone: text('timezone'),
  energyZone: text('energy_zone'),
  createdAt: integer("created_at", { mode: "timestamp" })
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .$defaultFn(() => new Date())
    .notNull(),
});

export const emissions = sqliteTable('emissions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  electricity: real('electricity').notNull(),
  gas: real('gas').notNull(),
  water: real('water').notNull(),
  waste: real('waste').notNull(),
  transport: real('transport').notNull(),
  totalCo2e: real('total_co2e').notNull(),
  periodMonth: integer('period_month').notNull(),
  periodYear: integer('period_year').notNull(),
  createdAt: text('created_at').notNull(),
});

export const actions = sqliteTable('actions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  impact: text('impact').notNull(),
  difficulty: text('difficulty').notNull(),
  points: integer('points').notNull(),
  iconName: text('icon_name').notNull(),
  isCustom: integer('is_custom', { mode: 'boolean' }).notNull().default(false),
  userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
  createdAt: text('created_at').notNull(),
});

export const userActions = sqliteTable('user_actions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  actionId: integer('action_id').notNull().references(() => actions.id),
  completedAt: text('completed_at').notNull(),
  notes: text('notes'),
});

export const creditsHistory = sqliteTable('credits_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  amount: integer('amount').notNull(),
  source: text('source').notNull(),
  actionId: integer('action_id').references(() => actions.id),
  description: text('description').notNull(),
  createdAt: text('created_at').notNull(),
});

export const documents = sqliteTable('documents', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  fileName: text('file_name').notNull(),
  fileType: text('file_type').notNull(),
  fileSize: integer('file_size').notNull(),
  fileUrl: text('file_url').notNull(),
  uploadSource: text('upload_source').notNull(),
  processingStatus: text('processing_status').notNull().default('pending'),
  ocrText: text('ocr_text'),
  parsedData: text('parsed_data'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const integrations = sqliteTable('integrations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  integrationType: text('integration_type').notNull(),
  providerName: text('provider_name').notNull(),
  accessToken: text('access_token').notNull(),
  refreshToken: text('refresh_token').notNull(),
  tokenExpiresAt: text('token_expires_at').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  lastSyncAt: text('last_sync_at'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", {
    mode: "timestamp",
  }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", {
    mode: "timestamp",
  }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),
});

export const dashboardMetrics = sqliteTable('dashboard_metrics', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  metricType: text('metric_type').notNull(),
  currentValue: real('current_value').notNull(),
  previousValue: real('previous_value').notNull(),
  trendPercentage: real('trend_percentage').notNull(),
  periodStart: text('period_start').notNull(),
  periodEnd: text('period_end').notNull(),
  updatedAt: text('updated_at').notNull(),
  createdAt: text('created_at').notNull(),
});

export const historicalEmissions = sqliteTable('historical_emissions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  year: integer('year').notNull(),
  month: integer('month').notNull(),
  electricityKwh: real('electricity_kwh').notNull(),
  gasM3: real('gas_m3').notNull(),
  waterLiters: real('water_liters').notNull(),
  wasteKg: real('waste_kg').notNull(),
  transportKm: real('transport_km').notNull(),
  totalCo2e: real('total_co2e').notNull(),
  renewablePercentage: real('renewable_percentage').notNull(),
  efficiencyScore: real('efficiency_score').notNull(),
  wasteDiversionRate: real('waste_diversion_rate').notNull(),
  createdAt: text('created_at').notNull(),
});

export const sustainabilityGoalsProgress = sqliteTable('sustainability_goals_progress', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  goalType: text('goal_type').notNull(),
  targetValue: real('target_value').notNull(),
  currentValue: real('current_value').notNull(),
  targetYear: integer('target_year').notNull(),
  progressPercentage: real('progress_percentage').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const industryComparisons = sqliteTable('industry_comparisons', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  industry: text('industry').notNull(),
  metricType: text('metric_type').notNull(),
  averageValue: real('average_value').notNull(),
  topQuartileValue: real('top_quartile_value').notNull(),
  bottomQuartileValue: real('bottom_quartile_value').notNull(),
  unit: text('unit').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const notifications = sqliteTable('notifications', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  link: text('link'),
  metadata: text('metadata'),
  isRead: integer('is_read', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull(),
});

export const notificationPreferences = sqliteTable('notification_preferences', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().unique().references(() => user.id, { onDelete: 'cascade' }),
  emissionAlerts: integer('emission_alerts', { mode: 'boolean' }).notNull().default(true),
  goalAlerts: integer('goal_alerts', { mode: 'boolean' }).notNull().default(true),
  leaderboardAlerts: integer('leaderboard_alerts', { mode: 'boolean' }).notNull().default(false),
  actionAlerts: integer('action_alerts', { mode: 'boolean' }).notNull().default(true),
  insightAlerts: integer('insight_alerts', { mode: 'boolean' }).notNull().default(true),
  complianceAlerts: integer('compliance_alerts', { mode: 'boolean' }).notNull().default(true),
  systemAlerts: integer('system_alerts', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const mediaGenerations = sqliteTable('media_generations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  type: text('type').notNull(), // "image" or "video"
  url: text('url').notNull(),
  prompt: text('prompt').notNull(),
  enhancedPrompt: text('enhanced_prompt'),
  model: text('model'), // "imagen-4.0-generate-001" or "gemini-2.5-flash-image"
  modelReason: text('model_reason'),
  contextType: text('context_type'), // "company_data", "progress", "insights", "recommendations", "custom"
  aspectRatio: text('aspect_ratio'), // e.g., "16:9", "1:1"
  edited: integer('edited', { mode: 'boolean' }).notNull().default(false),
  editParameters: text('edit_parameters'), // JSON string
  saved: integer('saved', { mode: 'boolean' }).notNull().default(false), // For Library feature
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const courses = sqliteTable('courses', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  description: text('description'),
  industry: text('industry'),
  difficultyLevel: text('difficulty_level').notNull(),
  estimatedHours: real('estimated_hours'),
  prerequisites: text('prerequisites'),
  learningObjectives: text('learning_objectives'),
  createdBy: text('created_by').notNull(),
  isPublished: integer('is_published', { mode: 'boolean' }).notNull().default(false),
  tags: text('tags'),
  thumbnailUrl: text('thumbnail_url'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const courseModules = sqliteTable('course_modules', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  order: integer('order').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  estimatedMinutes: integer('estimated_minutes'),
  createdAt: text('created_at').notNull(),
});

export const lessons = sqliteTable('lessons', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  moduleId: integer('module_id').notNull().references(() => courseModules.id, { onDelete: 'cascade' }),
  order: integer('order').notNull(),
  title: text('title').notNull(),
  contentType: text('content_type').notNull(),
  contentJson: text('content_json'),
  videoUrl: text('video_url'),
  isRequired: integer('is_required', { mode: 'boolean' }).notNull().default(true),
  estimatedMinutes: integer('estimated_minutes'),
  createdAt: text('created_at').notNull(),
});

export const assessments = sqliteTable('assessments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  lessonId: integer('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  questionsJson: text('questions_json').notNull(),
  passingScore: integer('passing_score').notNull(),
  maxAttempts: integer('max_attempts').notNull().default(3),
  createdAt: text('created_at').notNull(),
});

export const lmsUserProgress = sqliteTable('lms_user_progress', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  enrolledAt: text('enrolled_at').notNull(),
  startedAt: text('started_at'),
  completedAt: text('completed_at'),
  currentModuleId: integer('current_module_id'),
  currentLessonId: integer('current_lesson_id'),
  progressPercentage: real('progress_percentage').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const userLessonCompletions = sqliteTable('user_lesson_completions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  lessonId: integer('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  completedAt: text('completed_at').notNull(),
  timeSpent: integer('time_spent'),
  score: integer('score'),
  passed: integer('passed', { mode: 'boolean' }),
});

export const certificates = sqliteTable('certificates', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  issuedAt: text('issued_at').notNull(),
  certificateUrl: text('certificate_url'),
  verificationCode: text('verification_code').notNull().unique(),
});