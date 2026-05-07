/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_WS_URL: string;
  readonly GEMINI_API_KEY: string;
  readonly APP_URL: string;
  readonly VITE_INITIAL_BALANCE: string;
  readonly VITE_DEMO_MODE: string;
  readonly VITE_DEMO_USER_ID: string;
  readonly VITE_DEMO_TOKEN: string;
  readonly VITE_DEMO_USER_NAME: string;
  readonly VITE_DEMO_USER_EMAIL: string;
  readonly VITE_DEMO_PROFIT: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
