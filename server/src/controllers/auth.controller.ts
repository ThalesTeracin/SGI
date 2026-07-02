import { Request, Response } from "express";
import { authService } from "../services/auth.service";
import { userService } from "../services/user.service";
import { tenantService } from "../services/tenant.service";

export class AuthController {
  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json({ success: true, data: result });
  }

  async logout(req: Request, res: Response): Promise<void> {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await authService.logout(refreshToken);
    }
    res.json({ success: true, message: "Logout realizado com sucesso" });
  }

  async refresh(req: Request, res: Response): Promise<void> {
    const { refreshToken } = req.body;
    const result = await authService.refreshAccessToken(refreshToken);
    res.json({ success: true, data: result });
  }

  async changePassword(req: Request, res: Response): Promise<void> {
    const { currentPassword, newPassword } = req.body;
    const userId = (req as any).user.userId;
    await authService.changePassword(userId, currentPassword, newPassword);
    res.json({ success: true, message: "Senha alterada com sucesso" });
  }

  async requestPasswordReset(req: Request, res: Response): Promise<void> {
    const { email } = req.body;
    await authService.requestPasswordReset(email);
    res.json({ success: true, message: "Se o e-mail existir, enviaremos instruções para redefinição" });
  }

  async resetPassword(req: Request, res: Response): Promise<void> {
    const { token, email, newPassword } = req.body;
    await authService.resetPassword(token, email, newPassword);
    res.json({ success: true, message: "Senha redefinida com sucesso" });
  }

  async me(req: Request, res: Response): Promise<void> {
    res.json({ success: true, data: (req as any).user });
  }
}

export class TenantController {
  async create(req: Request, res: Response): Promise<void> {
    const tenant = await tenantService.create(req.body);
    res.status(201).json({ success: true, data: tenant });
  }

  async findById(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const tenant = await tenantService.findById(id);
    res.json({ success: true, data: tenant });
  }

  async findAll(req: Request, res: Response): Promise<void> {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const filters = {
      status: req.query.status as string | undefined,
      search: req.query.search as string | undefined,
    };
    const result = await tenantService.findAll({ page, limit }, filters);
    res.json({ success: true, data: result.data, meta: result.meta });
  }

  async update(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const tenant = await tenantService.update(id, req.body);
    res.json({ success: true, data: tenant });
  }

  async suspend(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const tenant = await tenantService.suspend(id);
    res.json({ success: true, data: tenant });
  }

  async activate(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const tenant = await tenantService.activate(id);
    res.json({ success: true, data: tenant });
  }

  async delete(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    await tenantService.delete(id);
    res.json({ success: true, message: "Empresa removida com sucesso" });
  }
}

export class UserController {
  async create(req: Request, res: Response): Promise<void> {
    const data = { ...req.body, tenantId: (req as any).tenantId };
    const user = await userService.create(data);
    const { password, ...userWithoutPassword } = user;
    res.status(201).json({ success: true, data: userWithoutPassword });
  }

  async findById(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const user = await userService.findById(id, (req as any).tenantId, (req as any).user.role);
    const { password, ...userWithoutPassword } = user;
    res.json({ success: true, data: userWithoutPassword });
  }

  async findAll(req: Request, res: Response): Promise<void> {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const isActiveParam = req.query.isActive as string | undefined;
    const filters = {
      role: req.query.role as string | undefined,
      isActive: isActiveParam === "true" ? true : isActiveParam === "false" ? false : undefined,
      search: req.query.search as string | undefined,
    };
    const result = await userService.findAll((req as any).tenantId, { page, limit }, filters, (req as any).user.role);
    res.json({ success: true, data: result.data, meta: result.meta });
  }

  async update(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const user = await userService.update(id, req.body, (req as any).tenantId, (req as any).user.role);
    const { password, ...userWithoutPassword } = user;
    res.json({ success: true, data: userWithoutPassword });
  }

  async delete(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    await userService.delete(id, (req as any).tenantId, (req as any).user.role);
    res.json({ success: true, message: "Usuário removido com sucesso" });
  }
}

export const authController = new AuthController();
export const tenantController = new TenantController();
export const userController = new UserController();