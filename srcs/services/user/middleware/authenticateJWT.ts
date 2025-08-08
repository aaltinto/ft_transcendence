import { FastifyRequest, FastifyReply } from "fastify";
import jwt from "jsonwebtoken";

declare module "fastify" {
  interface FastifyRequest {
    user?: any;
  }
}

export async function authenticateJWT(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return ;
  }
  const token = authHeader.replace("Bearer ","");
  try {
    const decoded = jwt.decode(token);
    request.user = decoded;
  } catch (err) {
    return ;
  }
}