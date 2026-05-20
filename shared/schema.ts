import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  timestamp,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const studentCorrespondence = pgTable("student_correspondence", {
  correspondenceID: varchar("correspondenceID").primaryKey(),
  applicationID: varchar("applicationID").notNull(),
  type: varchar("type").notNull(),
  dateCreated: timestamp("dateCreated").notNull(),
  subject: text("subject").notNull(),
  archived: boolean("archived").default(false).notNull(),
});

export const studentCorrespondenceFiles = pgTable(
  "student_correspondence_files",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    correspondenceID: varchar("correspondenceID").notNull(),
    name: text("name").notNull(),
    filename: text("filename").notNull(),
    archived: boolean("archived").default(false).notNull(),
  },
);

export const studentApplication = pgTable("student_application", {
  applicationID: varchar("applicationID").primaryKey(),
  studentNum: varchar("studentNum").notNull(),
  archived: boolean("archived").default(false).notNull(),
});

export const queryStudentSchema = z.object({
  studentNum: z.string().min(1, "Student number is required"),
});

export type QueryStudent = z.infer<typeof queryStudentSchema>;

export type StudentCorrespondence = typeof studentCorrespondence.$inferSelect;
export type StudentCorrespondenceFiles =
  typeof studentCorrespondenceFiles.$inferSelect;
export type StudentApplication = typeof studentApplication.$inferSelect;

export interface StudentCorrespondenceResult {
  document_type: string | null;
  name: string | null;
  content: string | null;
  note: string | null;
  documentID: string | null;
  file_name: string | null;
  stored_filename: string | null;
}

export interface StudentGradesResult {
  course_name: string | null;
  grade: string | null;
  percent: number | null;
}

export interface StudentTransactionsResult {
  receiptID: string | null;
  documentID: string | null;
}

export interface StudentRequirementsResult {
  srequirementID: string | null;
  name: string | null;
  note: string | null;
  documentID: string | null;
  file_name: string | null;
  stored_filename: string | null;
}

export interface StudentApplicationResult {
  applicationID: string | null;
  studentNum: string | null;
  firstname: string | null;
  surname: string | null;
  email: string | null;
  phone: string | null;
  gender: string | null;
  birthday: string | null;
  city: string | null;
  province: string | null;
  postal: string | null;
  country: string | null;
  program_name: string | null;
  program_startdate: string | null;
  program_enddate: string | null;
  application_status: string | null;
}
