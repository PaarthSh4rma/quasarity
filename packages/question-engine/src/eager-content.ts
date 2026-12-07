import current from "../../../data/generated/content-4.json";
import supernova from "../../../data/generated/content-3.json";
import ignition from "../../../data/generated/content-2.json";
import legacy from "../../../data/bundles/content-1.json";
import { registerContent } from "./content";

registerContent("content-4", current);
registerContent("content-1", legacy);
registerContent("content-2", ignition);
registerContent("content-3", supernova);
