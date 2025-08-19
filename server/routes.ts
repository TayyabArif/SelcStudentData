import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { queryStudentSchema } from "@shared/schema";
import { z } from "zod";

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

  const httpServer = createServer(app);
  return httpServer;
}
