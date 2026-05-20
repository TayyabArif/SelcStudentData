import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { queryStudentSchema } from "@shared/schema";
import { z } from "zod";
import { NodeSSH } from "node-ssh";
import path from "path";
import fs from "fs";

export async function registerRoutes(app: Express): Promise<Server> {
  // Query student correspondence data
  app.post("/api/query-student", async (req, res) => {
    try {
      const { studentNum } = queryStudentSchema.parse(req.body);
      
      const results = await storage.getStudentCorrespondence(studentNum);
      
      res.json({
        success: true,
        data: results,
        count: results.length,
        queryTime: "0.045s" // Mock query time for demonstration
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          message: error.errors[0]?.message || "Invalid input",
          errors: error.errors
        });
      } else {
        console.error("Query error:", error);
        res.status(500).json({
          success: false,
          message: "Internal server error occurred while querying database"
        });
      }
    }
  });

  // Student grades endpoint
  app.post("/api/query-student-grades", async (req, res) => {
    try {
      // Validate request body
      const validationResult = queryStudentSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid student number format. Must be 7 digits.",
          errors: validationResult.error.errors
        });
      }

      const { studentNum } = validationResult.data;
      const startTime = Date.now();
      
      // Query student grades from database
      const results = await storage.getStudentGrades(studentNum);
      const endTime = Date.now();
      const queryTime = `${endTime - startTime}ms`;
      
      res.json({
        success: true,
        data: results,
        count: results.length,
        queryTime,
        studentNum
      });
      
    } catch (error: any) {
      console.error('Student grades query error:', error);
      
      // Handle specific MySQL errors
      if (error.code === 'ECONNREFUSED') {
        return res.status(500).json({
          success: false,
          message: "Unable to connect to the database. Please check database connectivity."
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message || "An error occurred while querying student grades",
      });
    }
  });

  // Student transactions endpoint
  app.post("/api/query-student-transactions", async (req, res) => {
    try {
      const validationResult = queryStudentSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid student number format.",
          errors: validationResult.error.errors
        });
      }

      const { studentNum } = validationResult.data;
      const startTime = Date.now();
      
      const results = await storage.getStudentTransactions(studentNum);
      const endTime = Date.now();
      const queryTime = `${endTime - startTime}ms`;
      
      res.json({
        success: true,
        data: results,
        count: results.length,
        queryTime,
        studentNum
      });
      
    } catch (error: any) {
      console.error('Student transactions query error:', error);
      
      if (error.code === 'ECONNREFUSED') {
        return res.status(500).json({
          success: false,
          message: "Unable to connect to the database. Please check database connectivity."
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message || "An error occurred while querying student transactions",
      });
    }
  });

  // Student requirements endpoint
  app.post("/api/query-student-requirements", async (req, res) => {
    try {
      const validationResult = queryStudentSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid student number format.",
          errors: validationResult.error.errors
        });
      }

      const { studentNum } = validationResult.data;
      const startTime = Date.now();

      const results = await storage.getStudentRequirements(studentNum);
      const endTime = Date.now();
      const queryTime = `${endTime - startTime}ms`;

      res.json({
        success: true,
        data: results,
        count: results.length,
        queryTime,
        studentNum
      });

    } catch (error: any) {
      console.error('Student requirements query error:', error);

      if (error.code === 'ECONNREFUSED') {
        return res.status(500).json({
          success: false,
          message: "Unable to connect to the database. Please check database connectivity."
        });
      }

      res.status(500).json({
        success: false,
        message: error.message || "An error occurred while querying student requirements",
      });
    }
  });

  // Student application data endpoint
  app.post("/api/query-student-application", async (req, res) => {
    try {
      const validationResult = queryStudentSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid student number format.",
          errors: validationResult.error.errors
        });
      }

      const { studentNum } = validationResult.data;
      const startTime = Date.now();

      const results = await storage.getStudentApplication(studentNum);
      const endTime = Date.now();
      const queryTime = `${endTime - startTime}ms`;

      res.json({
        success: true,
        data: results,
        count: results.length,
        queryTime,
        studentNum
      });

    } catch (error: any) {
      console.error('Student application query error:', error);

      if (error.code === 'ECONNREFUSED') {
        return res.status(500).json({
          success: false,
          message: "Unable to connect to the database. Please check database connectivity."
        });
      }

      res.status(500).json({
        success: false,
        message: error.message || "An error occurred while querying student application data",
      });
    }
  });

  // Download file endpoint - Using SSH/SCP approach like your local setup
  app.get("/api/download-file", async (req, res) => {
    try {
      const { stored_filename, documentID, filename } = req.query;
      
      if (!stored_filename && !documentID) {
        return res.status(400).json({
          success: false,
          message: "No file available for download"
        });
      }

      // Check if SSH private key is available
      if (!process.env.SSH_PRIVATE_KEY) {
        return res.status(500).json({
          success: false,
          message: "SSH private key not configured"
        });
      }

      const ssh = new NodeSSH();
      
      try {
        // Create SSH connection using the same approach as your local scp command
        await ssh.connect({
          host: '67.211.220.106',
          username: 'root',
          privateKey: process.env.SSH_PRIVATE_KEY,
          readyTimeout: 30000,
          tryKeyboard: false,
          algorithms: {
            serverHostKey: ['ssh-rsa', 'ssh-dss', 'ecdsa-sha2-nistp256', 'ecdsa-sha2-nistp384', 'ecdsa-sha2-nistp521'],
            cipher: ['aes128-ctr', 'aes192-ctr', 'aes256-ctr', 'aes256-gcm', 'aes128-gcm'],
            hmac: ['hmac-sha2-256', 'hmac-sha2-512', 'hmac-sha1'],
            kex: ['ecdh-sha2-nistp256', 'ecdh-sha2-nistp384', 'ecdh-sha2-nistp521', 'diffie-hellman-group14-sha256']
          }
        });
        console.log('SSH connection established successfully');
      } catch (sshError: any) {
        console.error('SSH connection failed:', sshError);
        return res.status(500).json({
          success: false,
          message: `SSH connection failed: ${sshError.message || sshError}`
        });
      }

      let remotePath: string;
      let localFilename: string;
      
      // Determine file path based on your scp commands structure
      if (stored_filename && stored_filename !== 'null') {
        // scp root@67.211.220.106:/home/sftpuser/uploads/storage/correspondence/63854.pdf
        remotePath = `/home/sftpuser/uploads/storage/correspondence/${stored_filename}`;
        localFilename = stored_filename as string;
      } else if (documentID && parseInt(documentID as string) > 0) {
        // scp root@67.211.220.106:/home/sftpuser/uploads/storage/generated/generated/65860.pdf
        remotePath = `/home/sftpuser/uploads/storage/generated/generated/${documentID}.pdf`;
        localFilename = `${documentID}.pdf`;
      } else {
        await ssh.dispose();
        return res.status(404).json({
          success: false,
          message: "No valid file reference found"
        });
      }

      // Create temporary local path
      const tempDir = '/tmp';
      const tempFilePath = path.join(tempDir, `temp_${Date.now()}_${localFilename}`);
      
      try {
        console.log(`Downloading file from: ${remotePath}`);
        
        // Download file using the same path structure as your scp command
        await ssh.getFile(tempFilePath, remotePath);
        
        // Check if file exists and has content
        if (!fs.existsSync(tempFilePath)) {
          await ssh.dispose();
          return res.status(404).json({
            success: false,
            message: "File not found on server"
          });
        }

        const fileStats = fs.statSync(tempFilePath);
        console.log(`File downloaded successfully, size: ${fileStats.size} bytes`);
        
        if (fileStats.size === 0) {
          fs.unlinkSync(tempFilePath);
          await ssh.dispose();
          return res.status(404).json({
            success: false,
            message: "Downloaded file is empty"
          });
        }

        // Set response headers for file download - use filename from 'name' column
        const downloadFilename = (filename as string) || localFilename;
        res.setHeader('Content-Disposition', `attachment; filename="${downloadFilename}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Length', fileStats.size.toString());
        
        // Stream file to client
        const fileStream = fs.createReadStream(tempFilePath);
        fileStream.pipe(res);
        
        // Clean up temp file and SSH connection after streaming
        fileStream.on('end', async () => {
          try {
            fs.unlinkSync(tempFilePath);
            await ssh.dispose();
            console.log(`File ${downloadFilename} sent successfully`);
          } catch (cleanupError) {
            console.error('Cleanup error:', cleanupError);
          }
        });
        
        fileStream.on('error', async (error) => {
          console.error('File stream error:', error);
          try {
            if (fs.existsSync(tempFilePath)) {
              fs.unlinkSync(tempFilePath);
            }
            await ssh.dispose();
          } catch (cleanupError) {
            console.error('Cleanup error:', cleanupError);
          }
          if (!res.headersSent) {
            res.status(500).json({ success: false, message: "Error streaming file" });
          }
        });
        
      } catch (fileError: any) {
        console.error('File download error:', fileError);
        try {
          await ssh.dispose();
          if (fs.existsSync(tempFilePath)) {
            fs.unlinkSync(tempFilePath);
          }
        } catch (cleanupError) {
          console.error('Cleanup error:', cleanupError);
        }
        
        res.status(500).json({
          success: false,
          message: `Error downloading file from server: ${fileError.message || fileError}`
        });
      }
      
    } catch (error: any) {
      console.error('Download endpoint error:', error);
      res.status(500).json({
        success: false,
        message: `Internal server error during file download: ${error.message || error}`
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
