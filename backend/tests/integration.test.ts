import { describe, test, expect } from "bun:test";
import { api, authenticatedApi, signUpTestUser, expectStatus, connectWebSocket, connectAuthenticatedWebSocket, waitForMessage } from "./helpers";

describe("API Integration Tests", () => {
  // Shared state for chaining tests (e.g., created resource IDs, auth tokens)
  // let authToken: string;
  // let resourceId: string;

  // Diagram generation tests
  test("Generate diagram with valid Architecture request", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "Build a modern e-commerce platform with microservices",
        category: "Architecture",
      }),
    });
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.title).toBeDefined();
    expect(Array.isArray(data.nodes)).toBe(true);
    expect(Array.isArray(data.connections)).toBe(true);
  });

  test("Generate diagram with Mind Map category", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "Project planning and team organization",
        category: "Mind Map",
      }),
    });
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.nodes).toBeDefined();
  });

  test("Generate diagram with Flowchart category", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "User login and authentication flow",
        category: "Flowchart",
      }),
    });
    await expectStatus(res, 200);
  });

  test("Generate diagram with Strategy category", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "Company growth strategy for next year",
        category: "Strategy",
      }),
    });
    await expectStatus(res, 200);
  });

  test("Generate diagram with Roadmap category", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "Product development roadmap Q1-Q4",
        category: "Roadmap",
      }),
    });
    await expectStatus(res, 200);
  });

  test("Generate diagram with Workflow category", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "Customer support ticket resolution workflow",
        category: "Workflow",
      }),
    });
    await expectStatus(res, 200);
  });

  test("Generate diagram with Growth category", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "User acquisition and retention strategies",
        category: "Growth",
      }),
    });
    await expectStatus(res, 200);
  });

  test("Generate diagram with Concept category", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "Mobile app concept and features",
        category: "Concept",
      }),
    });
    await expectStatus(res, 200);
  });

  test("Missing required idea field returns 400", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: "Architecture",
      }),
    });
    await expectStatus(res, 400);
  });

  test("Missing required category field returns 400", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "Some diagram idea",
      }),
    });
    await expectStatus(res, 400);
  });

  test("Invalid category value returns 400", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "Some diagram idea",
        category: "InvalidCategory",
      }),
    });
    await expectStatus(res, 400);
  });

  test("Empty idea string returns 400", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "",
        category: "Architecture",
      }),
    });
    await expectStatus(res, 400);
  });

  test("Idea exceeding max length returns 400", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "a".repeat(501),
        category: "Architecture",
      }),
    });
    await expectStatus(res, 400);
  });

  test("Node objects contain required properties", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "Test diagram structure",
        category: "Mind Map",
      }),
    });
    await expectStatus(res, 200);
    const data = await res.json();
    if (data.nodes.length > 0) {
      const node = data.nodes[0];
      expect(node.id).toBeDefined();
      expect(node.label).toBeDefined();
      expect(typeof node.x).toBe("number");
      expect(typeof node.y).toBe("number");
      expect(["main", "branch", "leaf"]).toContain(node.type);
    }
  });

  test("Connection objects contain from and to fields", async () => {
    const res = await api("/api/generate-diagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: "Test connections structure",
        category: "Flowchart",
      }),
    });
    await expectStatus(res, 200);
    const data = await res.json();
    if (data.connections.length > 0) {
      const connection = data.connections[0];
      expect(connection.from).toBeDefined();
      expect(connection.to).toBeDefined();
    }
  });
});
