import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { eq } from "drizzle-orm";
import type { App } from "../index.js";
import * as schema from "../db/schema/schema.js";
import { getAuth } from "./auth.js";

interface ProjectSaveBody {
  id: string;
  title: string;
  category: string;
  idea: string;
  diagramData: any;
}

export function register(app: App, fastify: FastifyInstance) {
  const auth = getAuth(app.db);

  // Helper to authenticate session
  async function getSessionUser(request: FastifyRequest, reply: FastifyReply) {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      reply.status(401).send({ error: "Unauthorized" });
      return null;
    }
    return session.user;
  }

  // GET /api/projects - List user's projects
  fastify.get("/api/projects", async (request, reply) => {
    const user = await getSessionUser(request, reply);
    if (!user) return;

    app.logger.info({ userId: user.id }, "Fetching projects");
    const userProjects = await app.db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.userId, user.id));

    return userProjects;
  });

  // GET /api/projects/:id - Get a project
  fastify.get<{ Params: { id: string } }>("/api/projects/:id", async (request, reply) => {
    const user = await getSessionUser(request, reply);
    if (!user) return;

    const { id } = request.params;
    const result = await app.db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, id));

    if (result.length === 0) {
      return reply.status(404).send({ error: "Project not found" });
    }

    const project = result[0];
    if (project.userId !== user.id) {
      return reply.status(403).send({ error: "Forbidden" });
    }

    return project;
  });

  // POST /api/projects - Create or Update a project
  fastify.post<{ Body: ProjectSaveBody }>("/api/projects", {
    schema: {
      body: {
        type: "object",
        required: ["id", "title", "category", "idea", "diagramData"],
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          category: { type: "string" },
          idea: { type: "string" },
          diagramData: { type: "object" },
        },
      },
    },
  }, async (request, reply) => {
    const user = await getSessionUser(request, reply);
    if (!user) return;

    const { id, title, category, idea, diagramData } = request.body;

    app.logger.info({ userId: user.id, projectId: id }, "Saving project");

    const existing = await app.db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, id));

    if (existing.length > 0) {
      // Check ownership
      if (existing[0].userId !== user.id) {
        return reply.status(403).send({ error: "Forbidden" });
      }
      // Update
      await app.db
        .update(schema.projects)
        .set({
          title,
          category,
          idea,
          diagramData,
          updatedAt: new Date(),
        })
        .where(eq(schema.projects.id, id));
      
      app.logger.info({ projectId: id }, "Project updated successfully");
      return { success: true, id, message: "Project updated" };
    } else {
      // Insert
      await app.db
        .insert(schema.projects)
        .values({
          id,
          userId: user.id,
          title,
          category,
          idea,
          diagramData,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

      app.logger.info({ projectId: id }, "Project created successfully");
      return reply.status(201).send({ success: true, id, message: "Project created" });
    }
  });

  // DELETE /api/projects/:id - Delete a project
  fastify.delete<{ Params: { id: string } }>("/api/projects/:id", async (request, reply) => {
    const user = await getSessionUser(request, reply);
    if (!user) return;

    const { id } = request.params;
    const existing = await app.db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, id));

    if (existing.length === 0) {
      return reply.status(404).send({ error: "Project not found" });
    }

    if (existing[0].userId !== user.id) {
      return reply.status(403).send({ error: "Forbidden" });
    }

    await app.db
      .delete(schema.projects)
      .where(eq(schema.projects.id, id));

    app.logger.info({ projectId: id }, "Project deleted successfully");
    return { success: true, message: "Project deleted" };
  });
}
