import { z } from "zod";

export const SHIP_IDS = [
  "pathfinder",
  "voyager",
  "pulsar",
  "singularity",
] as const;
export const ShipIdSchema = z.enum(SHIP_IDS);
export type ShipId = z.infer<typeof ShipIdSchema>;
