const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'HR Management API',
      version: '1.0.0',
    },
    servers: [{ url: 'http://localhost:3000' }],
    tags: [
      { name: 'Auth' },
      { name: 'Employees' },
      { name: 'Me' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Employee: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            position: { type: 'string' },
            department: { type: 'string' },
            salary: { type: 'number' },
            role: { type: 'string', enum: ['admin', 'user'] },
            image_base64: { type: 'string', description: 'Base64 encoded image data' },
            image_type: { type: 'string', description: 'MIME type of the image (e.g., image/jpeg, image/png)' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        AuthSignIn: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
        AuthSignUp: {
          type: 'object',
          required: ['name', 'email', 'password', 'role'],
          properties: {
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
            position: { type: 'string' },
            department: { type: 'string' },
            salary: { type: 'number' },
            role: { type: 'string', enum: ['admin', 'user'] },
            image: {
              type: 'object',
              properties: {
                data: { type: 'string', description: 'Base64 encoded image data' },
                type: { type: 'string', description: 'MIME type of the image (e.g., image/jpeg, image/png)' }
              }
            },
          },
        },
        EmployeeCreate: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
            position: { type: 'string' },
            department: { type: 'string' },
            salary: { type: 'number' },
            image: {
              type: 'object',
              properties: {
                data: { type: 'string', description: 'Base64 encoded image data' },
                type: { type: 'string', description: 'MIME type of the image (e.g., image/jpeg, image/png)' }
              }
            }
          }
        },
        EmployeeUpdate: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            position: { type: 'string' },
            department: { type: 'string' },
            salary: { type: 'number' },
            image: {
              type: 'object',
              properties: {
                data: { type: 'string', description: 'Base64 encoded image data' },
                type: { type: 'string', description: 'MIME type of the image (e.g., image/jpeg, image/png)' }
              }
            }
          },
        },
        Error: {
          type: 'object',
          properties: { error: { type: 'string' } },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      '/api/auth/signin': {
        post: {
          tags: ['Auth'],
          summary: 'Sign in and receive JWT',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthSignIn' },
              },
            },
          },
          responses: {
            200: { 
              description: 'OK',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          token: { type: 'string', description: 'JWT token' },
                          user: {
                            type: 'object',
                            properties: {
                              id: { type: 'integer' },
                              name: { type: 'string' },
                              email: { type: 'string', format: 'email' },
                              role: { type: 'string', enum: ['admin', 'user'] },
                              image_base64: { type: 'string', description: 'Base64 encoded image data' },
                              image_type: { type: 'string', description: 'MIME type of the image' }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            401: { description: 'Invalid credentials', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/auth/signup': {
        post: {
          tags: ['Auth'],
          summary: 'Create a user (temporary seeding endpoint)',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthSignUp' },
              },
            },
          },
          responses: {
            201: { description: 'Created' },
            409: { description: 'Email already in use' },
          },
        },
      },
      '/api/auth/signout': {
        post: {
          tags: ['Auth'],
          summary: 'Sign out user',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'Sign out successful',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          message: { type: 'string' }
                        }
                      }
                    }
                  }
                }
              }
            },
            401: { description: 'Unauthorized' }
          }
        }
      },
      '/api/employees': {
        get: {
          tags: ['Employees'],
          summary: 'List employees',
          responses: {
            200: {
              description: 'OK',
              content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Employee' } } } },
            },
          },
        },
        post: {
          tags: ['Employees'],
          summary: 'Create employee (admin only)',
          requestBody: {
            required: true,
            content: {
              'application/json': { 
                schema: { $ref: '#/components/schemas/EmployeeCreate' },
                example: {
                  name: "John Doe",
                  email: "john@example.com",
                  password: "password123",
                  position: "Developer",
                  department: "IT",
                  salary: 50000,
                  image: {
                    data: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
                    type: "image/png"
                  }
                }
              },
            },
          },
          responses: { 201: { description: 'Created' }, 403: { description: 'Forbidden' } },
        },
      },
      '/api/employees/{id}': {
        get: {
          tags: ['Employees'],
          summary: 'Get employee by id (self or admin)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 200: { description: 'OK' }, 404: { description: 'Not found' } },
        },
        put: {
          tags: ['Employees'],
          summary: 'Update employee (admin only)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: { 
            required: true, 
            content: { 
              'application/json': { 
                schema: { $ref: '#/components/schemas/EmployeeUpdate' },
                example: {
                  name: "John Doe Updated",
                  position: "Senior Developer",
                  department: "Engineering",
                  salary: 75000,
                  image: {
                    data: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
                    type: "image/jpeg"
                  }
                }
              } 
            } 
          },
          responses: { 200: { description: 'OK' }, 404: { description: 'Not found' }, 403: { description: 'Forbidden' } },
        },
        delete: {
          tags: ['Employees'],
          summary: 'Delete employee (admin only)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 204: { description: 'No Content' }, 404: { description: 'Not found' }, 403: { description: 'Forbidden' } },
        },
      },
      '/api/me': {
        get: {
          tags: ['Me'],
          summary: 'Get current user profile',
          responses: { 200: { description: 'OK' }, 401: { description: 'Unauthorized' } },
        },
      },
    },
  },
  apis: [],
};

const openapiSpec = swaggerJsdoc(options);

module.exports = { openapiSpec };


