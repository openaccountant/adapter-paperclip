import { type, label, models, agentConfigurationDoc } from "../index.js";
import { execute } from "./execute.js";
import { testEnvironment } from "./test.js";

import type {
  ServerAdapterModule,
} from "@paperclipai/adapter-utils/server-utils";

export function createServerAdapter(): ServerAdapterModule {
  return {
    type,
    label,
    models,
    agentConfigurationDoc,
    execute,
    testEnvironment,
  };
}
