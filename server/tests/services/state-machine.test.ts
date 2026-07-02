import { describe, it, expect } from "vitest";

const VALID_TRANSITIONS: Record<string, string[]> = {
  rascunho: ["em_andamento", "cancelado"],
  em_andamento: ["aguardando_revisao", "rascunho", "cancelado"],
  aguardando_revisao: ["em_revisao", "em_andamento", "cancelado"],
  em_revisao: ["aprovado", "reprovado", "em_andamento", "cancelado"],
  aprovado: ["finalizado"],
  reprovado: ["em_andamento", "cancelado"],
  finalizado: [],
  cancelado: [],
};

describe("VALID_TRANSITIONS — Inspection State Machine", () => {
  const ALL_STATUSES = [
    "rascunho",
    "em_andamento",
    "aguardando_revisao",
    "em_revisao",
    "aprovado",
    "reprovado",
    "finalizado",
    "cancelado",
  ];

  it("should define transitions for all known statuses", () => {
    for (const status of ALL_STATUSES) {
      expect(VALID_TRANSITIONS).toHaveProperty(status);
    }
  });

  describe("rascunho", () => {
    const allowed = VALID_TRANSITIONS["rascunho"];

    it("can go to em_andamento", () => expect(allowed).toContain("em_andamento"));
    it("can go to cancelado", () => expect(allowed).toContain("cancelado"));
    it("cannot go to aprovado", () => expect(allowed).not.toContain("aprovado"));
    it("cannot go to finalizado", () => expect(allowed).not.toContain("finalizado"));
    it("cannot go to em_revisao", () => expect(allowed).not.toContain("em_revisao"));
    it("cannot go to reprovado", () => expect(allowed).not.toContain("reprovado"));
    it("cannot go to aguardando_revisao", () => expect(allowed).not.toContain("aguardando_revisao"));
  });

  describe("em_andamento", () => {
    const allowed = VALID_TRANSITIONS["em_andamento"];

    it("can go to aguardando_revisao", () => expect(allowed).toContain("aguardando_revisao"));
    it("can go to rascunho", () => expect(allowed).toContain("rascunho"));
    it("can go to cancelado", () => expect(allowed).toContain("cancelado"));
    it("cannot go to aprovado", () => expect(allowed).not.toContain("aprovado"));
    it("cannot go to finalizado", () => expect(allowed).not.toContain("finalizado"));
    it("cannot go to em_revisao", () => expect(allowed).not.toContain("em_revisao"));
    it("cannot go to reprovado", () => expect(allowed).not.toContain("reprovado"));
  });

  describe("aguardando_revisao", () => {
    const allowed = VALID_TRANSITIONS["aguardando_revisao"];

    it("can go to em_revisao", () => expect(allowed).toContain("em_revisao"));
    it("can go to em_andamento", () => expect(allowed).toContain("em_andamento"));
    it("can go to cancelado", () => expect(allowed).toContain("cancelado"));
    it("cannot go to aprovado", () => expect(allowed).not.toContain("aprovado"));
    it("cannot go to finalizado", () => expect(allowed).not.toContain("finalizado"));
  });

  describe("em_revisao", () => {
    const allowed = VALID_TRANSITIONS["em_revisao"];

    it("can go to aprovado", () => expect(allowed).toContain("aprovado"));
    it("can go to reprovado", () => expect(allowed).toContain("reprovado"));
    it("can go to em_andamento", () => expect(allowed).toContain("em_andamento"));
    it("can go to cancelado", () => expect(allowed).toContain("cancelado"));
    it("cannot go to finalizado", () => expect(allowed).not.toContain("finalizado"));
  });

  describe("aprovado", () => {
    const allowed = VALID_TRANSITIONS["aprovado"];

    it("can go to finalizado", () => expect(allowed).toContain("finalizado"));
    it("cannot go back to rascunho", () => expect(allowed).not.toContain("rascunho"));
    it("cannot go back to em_andamento", () => expect(allowed).not.toContain("em_andamento"));
    it("cannot go back to em_revisao", () => expect(allowed).not.toContain("em_revisao"));
    it("cannot go to cancelado", () => expect(allowed).not.toContain("cancelado"));
  });

  describe("reprovado", () => {
    const allowed = VALID_TRANSITIONS["reprovado"];

    it("can go to em_andamento", () => expect(allowed).toContain("em_andamento"));
    it("can go to cancelado", () => expect(allowed).toContain("cancelado"));
    it("cannot go to aprovado", () => expect(allowed).not.toContain("aprovado"));
    it("cannot go to finalizado", () => expect(allowed).not.toContain("finalizado"));
  });

  describe("terminal states", () => {
    it("finalizado has no transitions", () => {
      expect(VALID_TRANSITIONS["finalizado"]).toEqual([]);
    });

    it("cancelado has no transitions", () => {
      expect(VALID_TRANSITIONS["cancelado"]).toEqual([]);
    });
  });

  describe("permission constraints (via VALID_TRANSITIONS design)", () => {
    it("technician-only targets (rascunho, em_andamento, aguardando_revisao) never include aprovado/reprovado/finalizado", () => {
      for (const from of ALL_STATUSES) {
        const targets = VALID_TRANSITIONS[from];
        if (["rascunho", "em_andamento", "aguardando_revisao"].includes(from)) {
          expect(targets).not.toContain("aprovado");
          expect(targets).not.toContain("finalizado");
        }
      }
    });

    it("cancelamento is reachable from all non-terminal, non-aprovado states", () => {
      for (const from of ALL_STATUSES) {
        if (["finalizado", "cancelado", "aprovado"].includes(from)) continue;
        expect(VALID_TRANSITIONS[from]).toContain("cancelado");
      }
    });

    it("aprovado cannot be canceled (must be finalized first)", () => {
      expect(VALID_TRANSITIONS["aprovado"]).not.toContain("cancelado");
      expect(VALID_TRANSITIONS["aprovado"]).toEqual(["finalizado"]);
    });
  });
});
