import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../config/database.js";
import { HttpError } from "../utils/http-error.js";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Informe ao menos 2 caracteres.").max(100),
  email: z.string().trim().email("E-mail inválido.").transform((value) => value.toLowerCase()),
  password: z.string().min(8, "A senha deve ter ao menos 8 caracteres.").max(72),
});
const loginSchema = z.object({ email: z.string().email().transform((value) => value.toLowerCase()), password: z.string().min(1) });

function issueToken(user: { id: string; email: string }) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET deve possuir ao menos 32 caracteres.");
  return jwt.sign({ sub: user.id, email: user.email }, secret, { expiresIn: process.env.JWT_EXPIRES_IN || "8h" } as jwt.SignOptions);
}

export const authService = {
  async register(input: unknown) {
    const data = registerSchema.parse(input);
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new HttpError(400, "Este e-mail já está cadastrado.");
    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await prisma.user.create({ data: { name: data.name, email: data.email, passwordHash }, select: { id: true, name: true, email: true, createdAt: true } });
    return { user, token: issueToken(user) };
  },
  async login(input: unknown) {
    const data = loginSchema.parse(input);
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) throw new HttpError(401, "E-mail ou senha incorretos.");
    const safeUser = { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
    return { user: safeUser, token: issueToken(user) };
  },
  async me(id: string) {
    const user = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, createdAt: true } });
    if (!user) throw new HttpError(401, "Sessão inválida. Entre novamente.");
    return user;
  },
};
