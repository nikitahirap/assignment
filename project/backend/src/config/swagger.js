const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Task Manager REST API',
      version: '1.0.0',
      description: 'Scalable REST API with JWT Auth & Role-Based Access Control',
      contact: { name: 'API Support', email: 'support@example.com' },
    },
    servers: [{ url: 'http://localhost:5000', description: 'Development server' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'], // Swagger reads JSDoc comments from route files
};

module.exports = swaggerJsdoc(options);
