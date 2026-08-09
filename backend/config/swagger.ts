import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "EasyPM API",
            version: "1.0.0",
            description: "AI-powered project management assistant for small teams"
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            },
            schemas: {
                User: {
                    type: "object",
                    properties: {
                        _id: { type: "string" },
                        username: { type: "string" },
                        email: { type: "string" }
                    }
                },
                Project: {
                    type: "object",
                    properties: {
                        _id: { type: "string" },
                        name: { type: "string" },
                        description: { type: "string" },
                        owner: { $ref: "#/components/schemas/User" },
                        members: {
                            type: "array",
                            items: { $ref: "#/components/schemas/User" }
                        },
                        createdAt: { type: "string", format: "date-time" },
                        updatedAt: { type: "string", format: "date-time" }
                    }
                },
                Task: {
                    type: "object",
                    properties: {
                        _id: { type: "string" },
                        title: { type: "string" },
                        description: { type: "string" },
                        project: { type: "string" },
                        assignee: { $ref: "#/components/schemas/User" },
                        createdBy: { $ref: "#/components/schemas/User" },
                        status: { type: "string", enum: ["todo", "in-progress", "done"] },
                        priority: { type: "string", enum: ["low", "medium", "high"] },
                        dueDate: { type: "string", format: "date-time" },
                        createdAt: { type: "string", format: "date-time" },
                        updatedAt: { type: "string", format: "date-time" }
                    }
                }
            }
        },
        security: [{ bearerAuth: [] }]
    },
    apis: ["./backend/routes/*.ts"]
};

export const swaggerSpec = swaggerJsdoc(options);
