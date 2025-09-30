import { type StudentCorrespondenceResult, type StudentGradesResult, type StudentTransactionsResult, type QueryStudent } from "@shared/schema";
import mysql from "mysql2/promise";

export interface IStorage {
  getStudentCorrespondence(studentNum: string): Promise<StudentCorrespondenceResult[]>;
  getStudentGrades(studentNum: string): Promise<StudentGradesResult[]>;
  getStudentTransactions(studentNum: string): Promise<StudentTransactionsResult[]>;
}

export class MySQLStorage implements IStorage {
  private connectionConfig = {
    host: '67.211.220.106',
    user: 'root',
    password: 'Ry!Asghar0922',
    database: 'mysis',
    port: 3306,
    connectTimeout: 60000,
    acquireTimeout: 60000,
    timeout: 60000
  };

  async getStudentCorrespondence(studentNum: string): Promise<StudentCorrespondenceResult[]> {
    const connection = await mysql.createConnection(this.connectionConfig);
    
    try {
      const query = `
        SELECT 
            sct.name AS document_type,
            sc.name,
            sc.content,
            sc.note,
            sc.documentID,
            scf.name AS file_name,
            scf.filename AS stored_filename
        FROM student_correspondence sc
        LEFT JOIN student_correspondence_files scf 
            ON sc.correspondenceID = scf.correspondenceID 
            AND scf.archived = 0
        LEFT JOIN student_correspondence_types sct
            ON sc.typeID = sct.typeID
        INNER JOIN student_application sa
            ON sc.applicationID = sa.applicationID 
            AND sa.archived = 0
        WHERE sa.studentNum = ?
          AND sc.archived = 0
      `;
      
      const [rows] = await connection.execute(query, [studentNum]) as [any[], any];
      
      // Transform MySQL results to match our interface - keeping all fields from the query
      console.log('Sample row from database:', rows.length > 0 ? Object.keys(rows[0]) : 'No results');
      const results = rows.map(row => ({
        ...row, // Include all fields from the database
        dateCreated: row.dateCreated ? new Date(row.dateCreated) : null,
        archived: Boolean(row.archived),
        file_name: row.file_name || undefined,
        stored_filename: row.stored_filename || undefined
      }));
      
      return results;
    } catch (error) {
      console.error('MySQL query error:', error);
      throw error;
    } finally {
      await connection.end();
    }
  }

  async getStudentGrades(studentNum: string): Promise<StudentGradesResult[]> {
    const connection = await mysql.createConnection(this.connectionConfig);
    
    try {
      const query = `
        SELECT 
            c.name AS course_name,
            fm.grade,
            fm.percent
        FROM student_application sa
        INNER JOIN student_courses sc 
            ON sa.applicationID = sc.applicationID AND sc.archived = 0
        INNER JOIN course c 
            ON sc.courseID = c.courseID AND c.archived = 0
        LEFT JOIN final_marks fm 
            ON sc.scourseID = fm.scourseID 
            AND sc.applicationID = fm.applicationID
            AND fm.archived = 0
        WHERE sa.studentNum = ?
          AND sa.archived = 0
        LIMIT 1000
      `;
      
      const [rows] = await connection.execute(query, [studentNum]) as [any[], any];
      
      console.log('Student grades query result count:', rows.length);
      const results = rows.map(row => ({
        course_name: row.course_name || null,
        grade: row.grade || null,
        percent: row.percent ? parseFloat(row.percent) : null
      }));
      
      return results;
    } catch (error) {
      console.error('MySQL grades query error:', error);
      throw error;
    } finally {
      await connection.end();
    }
  }

  async getStudentTransactions(studentNum: string): Promise<StudentTransactionsResult[]> {
    const connection = await mysql.createConnection(this.connectionConfig);
    
    try {
      const query = `
        SELECT
          t.receiptID,
          i.documentID
        FROM student_application a
        LEFT JOIN student_tuition_transactions t
          ON a.applicationID = t.applicationID
          AND t.archived = 0
        LEFT JOIN student_tuition_invoices i
          ON a.applicationID = i.applicationID
          AND i.archived = 0
        WHERE a.studentNum = ?
      `;
      
      const [rows] = await connection.execute(query, [studentNum]) as [any[], any];
      
      console.log('Student transactions query result count:', rows.length);
      const results = rows.map(row => ({
        receiptID: row.receiptID || null,
        documentID: row.documentID || null
      }));
      
      return results;
    } catch (error) {
      console.error('MySQL transactions query error:', error);
      throw error;
    } finally {
      await connection.end();
    }
  }
}

export const storage = new MySQLStorage();
