import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { gateway } from '@specific-dev/framework';
import { generateText, Output } from 'ai';
import type { App } from '../index.js';

const DiagramNodeSchema = z.object({
  id: z.string().describe('Unique identifier for the node'),
  label: z.string().describe('Text label on the node'),
  x: z.number().describe('X coordinate on canvas'),
  y: z.number().describe('Y coordinate on canvas'),
  width: z.number().describe('Width of the node shape'),
  height: z.number().describe('Height of the node shape'),
  shape: z.enum(['rect', 'rounded', 'ellipse', 'diamond', 'stadium', 'system-boundary', 'class-body']).describe('The visual shape matching the node type'),
  color: z.string().optional().describe('Accent hex color code (e.g. #00D4B8)'),
  textColor: z.string().optional().describe('Text hex color code (e.g. #FFFFFF)'),
  fontSize: z.number().optional().describe('Font size (e.g. 12-14)'),
  subLabels: z.array(z.string()).optional().describe('Attributes, fields, or operations inside the node (for ER or Class diagrams)'),
  type: z.enum(['main', 'branch', 'leaf']).optional().describe('Legacy node type role for backward compatibility')
});

const DiagramConnectionSchema = z.object({
  from: z.string().describe('Source node ID'),
  to: z.string().describe('Target node ID'),
  label: z.string().optional().describe('Label on the connector line (e.g. "extends", "has", "1..N")'),
  arrowHead: z.enum(['open', 'filled', 'none']).optional().describe('Connector arrowhead style'),
  dashed: z.boolean().optional().describe('True if the connection line should be dashed')
});

const DiagramSchema = z.object({
  title: z.string().describe('A concise title for the diagram (3-6 words)'),
  nodes: z.array(DiagramNodeSchema).describe('All nodes in the diagram'),
  connections: z.array(DiagramConnectionSchema).describe('Connections between node ids'),
  canvasWidth: z.number().describe('Canvas width (typically 800-1000)'),
  canvasHeight: z.number().describe('Canvas height (typically 800-1000)'),
});

type Diagram = z.infer<typeof DiagramSchema>;

const VALID_CATEGORIES = [
  'Mind Map',
  'ER Diagram',
  'Use Case Diagram',
  'Class Diagram',
  'Flowchart',
  'Test Case Diagram',
  'Business Process Diagram',
  'Concept Map'
];

interface GenerateDiagramBody {
  idea: string;
  category: string;
}

const SYSTEM_PROMPT = `You are an expert AI software architect and diagram layout designer.
Your task is to analyze the user's idea and generate a structured diagram matching the requested diagram type.

Choose the layout structure, coordinates, and shapes based on the category:

1. Mind Map:
   - Radial layout radiating from the center.
   - Root node in center (x=450, y=400, shape="ellipse", width=170, height=70, color="#7B6FFF")
   - Main branches radiating outwards (angles evenly spaced around the circle, radius 220).
   - Leaf nodes offset further (radius 360).
   - Shapes: root="ellipse", branches="rounded", leaves="rounded".

2. ER Diagram:
   - Relational database schema layout.
   - Entities use shape="rect", width=160, height=100.
   - Include entity attributes in subLabels (e.g., "- id: uuid", "- name: varchar").
   - Relationships can use shape="diamond" (width=80, height=44) or connect entities directly.
   - Connector lines have labels (e.g. "1", "N", "1..N") and arrowHead="none".

3. Use Case Diagram:
   - Actors on the left (x=80, shape="stadium", width=110, height=52, color="#F59E0B").
   - System boundary box in the middle (shape="system-boundary", x=220, y=50, width=320, height=500, color="transparent").
   - Use cases stacked vertically inside the system boundary (x=260, shape="ellipse", width=240, height=52, color="#10B981").
   - Connect actors to their corresponding use cases.

4. Class Diagram:
   - OOP classes showing attributes and methods.
   - Use shape="class-body", width=180, height=140.
   - Include properties in first half of subLabels (e.g. "- name: String") and methods in the second half (e.g. "+ getName(): String").
   - Use association lines with arrowHead="open" or "filled" and label ("extends", "implements", "has").

5. Flowchart & Business Process Diagram:
   - Linear flow from top to bottom (y increases sequentially).
   - Start node at top (y=60, shape="ellipse", width=120, height=50, color="#1F2937").
   - Process steps (shape="rounded", width=220, height=55, color="#6366F1").
   - Decisions (shape="diamond", width=100, height=60, color="#F59E0B").
   - Path lines from decisions have connection labels ("Yes", "No") and arrowHead="filled".
   - End node at bottom (shape="ellipse", width=120, height=50, color="#1F2937").

6. Test Case Diagram:
   - Structured visual representing test suite hierarchy.
   - Main suite (x=450, y=80, shape="rounded"), test cases branching out horizontally or vertically.

7. Concept Map:
   - Semantic web of concepts.
   - Nodes (shape="rounded", width=150, height=50) spread across canvas, linked with relationship label text on connections.

Layout rules:
- Canvas size is canvasWidth x canvasHeight (use 900 x 860).
- Keep nodes spaced apart (at least 70px margin) to avoid overlapping.
- x and y represent the top-left coordinate of the node.
- All coordinate values must be within canvas bounds (x in [40, canvasWidth-200], y in [40, canvasHeight-100]).
- Keep labels concise (1-4 words).`;

export function register(app: App, fastify: FastifyInstance) {
  fastify.post<{ Body: GenerateDiagramBody }>('/api/generate-diagram', {
    schema: {
      description: 'Generate a structured diagram using AI',
      tags: ['diagrams'],
      body: {
        type: 'object',
        required: ['idea', 'category'],
        properties: {
          idea: {
            type: 'string',
            description: 'The idea or concept for the diagram',
            minLength: 1,
            maxLength: 500,
          },
          category: {
            type: 'string',
            description: 'The diagram category',
            enum: VALID_CATEGORIES,
          },
        },
      },
    },
  }, async (
    request: FastifyRequest<{ Body: GenerateDiagramBody }>,
    reply: FastifyReply
  ): Promise<Diagram | void> => {
    const { idea, category } = request.body;

    app.logger.info(
      { idea: idea.substring(0, 50), category },
      'Generating diagram via Gemini AI'
    );

    // Validate idea
    if (!idea || idea.trim().length === 0) {
      app.logger.warn({ body: request.body }, 'Invalid idea: empty string');
      return reply.status(400).send({ error: 'idea must be a non-empty string' });
    }

    if (idea.length > 500) {
      app.logger.warn({ ideaLength: idea.length }, 'Invalid idea: exceeds max length');
      return reply.status(400).send({ error: 'idea must not exceed 500 characters' });
    }

    // Validate category
    if (!VALID_CATEGORIES.includes(category)) {
      app.logger.warn({ category }, 'Invalid category');
      return reply.status(400).send({
        error: `category must be one of: ${VALID_CATEGORIES.join(', ')}`,
      });
    }

    try {
      const result = await generateText({
        model: gateway('google/gemini-2.5-flash'),
        output: Output.object({
          schema: DiagramSchema,
        }),
        system: SYSTEM_PROMPT,
        prompt: `Category: ${category}\nIdea: ${idea}`,
      });

      const output = (result as any).output || (result as any);

      // Verify structure is compliant
      if (!output || !output.nodes || !output.connections) {
        throw new Error('Gemini returned an invalid diagram format');
      }

      app.logger.info(
        {
          nodeCount: output.nodes.length,
          connectionCount: output.connections.length,
          title: output.title,
        },
        'Diagram generated successfully'
      );

      return output;
    } catch (error) {
      app.logger.error(
        { err: error, idea: idea.substring(0, 50), category },
        'Failed to generate diagram via Gemini'
      );
      return reply.status(500).send({ error: 'Failed to generate diagram' });
    }
  });
}
