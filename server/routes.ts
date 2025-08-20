import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { queryStudentSchema } from "@shared/schema";
import { z } from "zod";
import path from "path";
import fs from "fs";
import https from "https";
import http from "http";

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

  // Download file endpoint - Using HTTP approach instead of SSH
  app.get("/api/download-file", async (req, res) => {
    try {
      const { stored_filename, documentID, filename } = req.query;
      
      if (!stored_filename && !documentID) {
        return res.status(400).json({
          success: false,
          message: "No file available for download"
        });
      }

      let fileUrl: string;
      let localFilename: string;
      
      // Determine file URL based on your server's URL structure
      if (stored_filename && stored_filename !== 'null') {
        // Access from correspondence folder
        fileUrl = `http://67.211.220.106:8080/files/correspondence/${stored_filename}`;
        localFilename = stored_filename as string;
      } else if (documentID && parseInt(documentID as string) > 0) {
        // Access from generated folder
        fileUrl = `http://67.211.220.106:8080/files/generated/generated/${documentID}.pdf`;
        localFilename = `${documentID}.pdf`;
      } else {
        return res.status(404).json({
          success: false,
          message: "No valid file reference found"
        });
      }

      const downloadFilename = (filename as string) || localFilename;
      
      // Authentication credentials
      const auth = Buffer.from('admin:Ljc+vHJ_<2mp').toString('base64');
      
      // Try multiple URL patterns
      const urlsToTry = [
        fileUrl,
        fileUrl.replace('/files/', '/'),  // In case the path is different
      ];
      
      let fileFound = false;
      
      for (const url of urlsToTry) {
        try {
          console.log(`Trying to download from: ${url}`);
          
          const success = await new Promise<boolean>((resolve) => {
            const urlObj = new URL(url);
            const options = {
              hostname: urlObj.hostname,
              port: urlObj.port,
              path: urlObj.pathname,
              method: 'GET',
              headers: {
                'Authorization': `Basic ${auth}`,
                'User-Agent': 'Student-Correspondence-System',
                'Accept': 'application/pdf,application/octet-stream,*/*',
                'Cache-Control': 'no-cache'
              }
            };
            
            console.log(`Making request to: ${url} with auth header`);
            const request = http.request(options, (httpRes) => {
              console.log(`Response from ${url}: ${httpRes.statusCode}, Content-Length: ${httpRes.headers['content-length']}, Content-Type: ${httpRes.headers['content-type']}`);
              
              if (httpRes.statusCode === 200) {
                const contentType = httpRes.headers['content-type'] || '';
                
                // Check if we're getting HTML instead of a file (login page/error page)
                if (contentType.includes('text/html')) {
                  console.log(`Received HTML page instead of file from: ${url}`);
                  
                  // Let's see what content we're getting
                  let htmlContent = '';
                  httpRes.on('data', (chunk) => {
                    htmlContent += chunk.toString();
                  });
                  httpRes.on('end', () => {
                    console.log(`HTML content preview: ${htmlContent.substring(0, 200)}...`);
                  });
                  
                  resolve(false);
                  return;
                }
                
                const contentLength = httpRes.headers['content-length'];
                
                // Check if content length is 0
                if (contentLength === '0') {
                  console.log(`Empty file from: ${url}`);
                  resolve(false);
                  return;
                }
                
                // Set response headers for file download
                res.setHeader('Content-Disposition', `attachment; filename="${downloadFilename}"`);
                res.setHeader('Content-Type', httpRes.headers['content-type'] || 'application/pdf');
                if (contentLength) {
                  res.setHeader('Content-Length', contentLength);
                }
                
                let bytesReceived = 0;
                
                // Monitor data reception
                httpRes.on('data', (chunk) => {
                  bytesReceived += chunk.length;
                });
                
                httpRes.on('end', () => {
                  console.log(`Successfully downloaded file from: ${url}, bytes received: ${bytesReceived}`);
                  if (bytesReceived > 0) {
                    resolve(true);
                  } else {
                    console.log(`No data received from: ${url}`);
                    resolve(false);
                  }
                });
                
                httpRes.on('error', (error) => {
                  console.error(`Stream error from ${url}:`, error);
                  resolve(false);
                });
                
                // Stream file to client
                httpRes.pipe(res);
              } else {
                console.log(`HTTP ${httpRes.statusCode} from: ${url}`);
                resolve(false);
              }
            });
            
            request.on('error', (error) => {
              console.error(`Request error for ${url}:`, error);
              resolve(false);
            });
            
            request.setTimeout(10000, () => {
              console.log(`Timeout for: ${url}`);
              request.destroy();
              resolve(false);
            });
            
            // End the request
            request.end();
          });
          
          if (success) {
            fileFound = true;
            break;
          }
        } catch (error) {
          console.error(`Error trying URL ${url}:`, error);
          continue;
        }
      }
      
      if (!fileFound) {
        res.status(404).json({
          success: false,
          message: "File not accessible via HTTP. Please ensure your server has a web server running that can serve files from the storage directories."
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
