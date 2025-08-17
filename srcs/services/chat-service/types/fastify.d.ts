import 'fastify';

declare module 'fastify' {
  export interface FastifyRequest {
    user?: {
      id: number;
      username: string;
      iat: number;
      exp: number;
    };
  }
}
