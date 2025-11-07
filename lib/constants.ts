export const sourceLanguages = [
  { id: "python", name: "Python" },
  { id: "java", name: "Java" },
  { id: "scala", name: "Scala" },
  { id: "javascript", name: "JavaScript" },
  { id: "typescript", name: "TypeScript" },
  { id: "sql", name: "SQL (General)" },
  { id: "hive", name: "Hive SQL" },
  { id: "impala", name: "Impala SQL" },
  { id: "postgresql", name: "PostgreSQL" },
  { id: "mysql", name: "MySQL" },
  { id: "pyspark", name: "PySpark" },
  { id: "go", name: "Go" },
  { id: "rust", name: "Rust" },
  { id: "csharp", name: "C#" },
];

export const destinationLanguages = [
  { id: "pyspark", name: "PySpark" },
  { id: "java", name: "Java" },
  { id: "scala", name: "Scala" },
  { id: "python", name: "Python" },
  { id: "javascript", name: "JavaScript" },
  { id: "typescript", name: "TypeScript" },
  { id: "go", name: "Go" },
  { id: "rust", name: "Rust" },
  { id: "csharp", name: "C#" },
];

export const aiModels = [
  { id: "gpt-4", name: "GPT-4", provider: "openai" },
  { id: "gpt-3.5-turbo", name: "GPT-3.5 Turbo", provider: "openai" },
  { id: "claude-3-opus", name: "Claude 3 Opus", provider: "anthropic" },
  { id: "claude-3-sonnet", name: "Claude 3 Sonnet", provider: "anthropic" },
  { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", provider: "google" },
  { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", provider: "google" },
  { id: "gemini-1.5-pro", name: "Gemini 1.5 Pro", provider: "google" },
  { id: "gemini-1.5-flash", name: "Gemini 1.5 Flash", provider: "google" },
  { id: "llama-3.1", name: "Ollama3.1", provider: "ollama" },
];
