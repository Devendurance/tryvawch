import "dotenv/config";
import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_PORT: z.coerce.number().int().positive().default(8801),
  API_KEY: z.string().min(1).default("demo-key"),
  DATABASE_URL: z.string().min(1),
  DATABASE_URL_UNPOOLED: z.string().optional(),
  CHAIN_ID: z.coerce.number().int().positive().default(44005),
  RPC_URL: z.string().url().default("https://rpc-test.qday.info"),
  TUSD8_ADDRESS: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/)
    .default("0x456569838f1d43009A91ebA4263147Afd7233483"),
  VAULT_ADDRESS: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/)
    .optional(),
  VAULT_DEPLOY_BLOCK: z.coerce.number().int().nonnegative().default(0),
  CLOSE_REGISTRY_ADDRESS: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/)
    .optional(),
  VENDOR_REGISTRY_ADDRESS: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/)
    .optional(),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_BASE_URL: z.string().url().optional(),
  OPENAI_MODEL: z.string().default("gpt-4o-mini"),
  RESEND_API_KEY: z.string().optional(),
  RESEND_WEBHOOK_SECRET: z.string().optional(),
  RESEND_FROM: z.string().default("Vawch <notifications@vawch.endyos.xyz>"),
  INBOUND_ADDRESS: z.string().default("ap@vawch.endyos.xyz"),
  NOTIFICATION_EMAIL: z.string().email().optional(),
  UPLOAD_DIR: z.string().default("var/uploads"),
  APP_URL: z.string().default("http://localhost:3000"),
  AUTH_SECRET: z.string().min(16).default("vawch-wallet-auth-v1"),
  RELAYER_PRIVATE_KEY: z.string().optional(),
  AGENT_PRIVATE_KEY: z.string().optional(),
  VAULT_OWNER_PRIVATE_KEY: z.string().optional(),
  TREASURY_PRIVATE_KEY: z.string().optional(),
  DEMO_TREASURY_ADDRESS: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/)
    .optional(),
});

export const env = EnvSchema.parse(process.env);
