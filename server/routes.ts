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

  // Download file endpoint
  app.get("/api/download-file", async (req, res) => {
    try {
      const { stored_filename, documentID, filename } = req.query;
      
      if (!stored_filename && !documentID) {
        return res.status(400).json({
          success: false,
          message: "No file available for download"
        });
      }

      const ssh = new NodeSSH();
      
      // SSH connection configuration
      await ssh.connect({
        host: '67.211.220.106',
        username: 'root',
        privateKeyPath: process.env.SSH_KEY_PATH || '~/.ssh/id_rsa_mysis'
      });

      let remotePath: string;
      let localFilename: string;
      
      // Determine file path based on your logic
      if (stored_filename && stored_filename !== 'null') {
        // Download from correspondence folder
        remotePath = `/home/sftpuser/uploads/storage/correspondence/${stored_filename}`;
        localFilename = stored_filename as string;
      } else if (documentID && parseInt(documentID as string) > 0) {
        // Download from generated folder
        remotePath = `/home/sftpuser/uploads/storage/generated/${documentID}.pdf`;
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
        // Download file from remote server
        await ssh.getFile(tempFilePath, remotePath);
        
        // Check if file exists
        if (!fs.existsSync(tempFilePath)) {
          await ssh.dispose();
          return res.status(404).json({
            success: false,
            message: "File not found on server"
          });
        }

        // Set response headers for file download
        const downloadFilename = (filename as string) || localFilename;
        res.setHeader('Content-Disposition', `attachment; filename="${downloadFilename}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        
        // Stream file to client
        const fileStream = fs.createReadStream(tempFilePath);
        fileStream.pipe(res);
        
        // Clean up temp file and SSH connection after streaming
        fileStream.on('end', async () => {
          try {
            fs.unlinkSync(tempFilePath);
            await ssh.dispose();
          } catch (cleanupError) {
            console.error('Cleanup error:', cleanupError);
          }
        });
        
        fileStream.on('error', async (error) => {
          console.error('File stream error:', error);
          try {
            fs.unlinkSync(tempFilePath);
            await ssh.dispose();
          } catch (cleanupError) {
            console.error('Cleanup error:', cleanupError);
          }
          if (!res.headersSent) {
            res.status(500).json({ success: false, message: "Error streaming file" });
          }
        });
        
      } catch (fileError) {
        console.error('File download error:', fileError);
        await ssh.dispose();
        
        // Clean up temp file if it exists
        if (fs.existsSync(tempFilePath)) {
          fs.unlinkSync(tempFilePath);
        }
        
        res.status(500).json({
          success: false,
          message: "Error downloading file from server"
        });
      }
      
    } catch (error) {
      console.error('Download endpoint error:', error);
      res.status(500).json({
        success: false,
        message: "Internal server error during file download"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
