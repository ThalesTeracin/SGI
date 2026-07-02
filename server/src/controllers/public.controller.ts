import { Request, Response } from "express";
import { publicService } from "../services/public.service";
import { publicSignupSchema } from "../validators/public.validator";
import { AppError } from "../middleware/error.middleware";

export class PublicController {
  async signup(req: Request, res: Response): Promise<void> {
    const parse = publicSignupSchema.safeParse({ body: req.body });
    if (!parse.success) {
      const messages = parse.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join("; ");
      throw new AppError(400, messages, "VALIDATION_ERROR");
    }

    const result = await publicService.signup(parse.data.body);
    res.status(201).json({ success: true, data: result });
  }

  async listPlans(req: Request, res: Response): Promise<void> {
    const plans = await publicService.listPublicPlans();
    res.json({ success: true, data: plans });
  }
}

export const publicController = new PublicController();
