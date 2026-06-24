export const assistantTypes = [
  "terraform",
  "kubernetes",
  "dockerfile",
  "cicd",
] as const;

export type AssistantType = (typeof assistantTypes)[number];

export type AssistantConfig = {
  id: AssistantType;
  name: string;
  shortName: string;
  description: string;
  placeholder: string;
  systemPrompt: string;
  accent: string;
};

export const assistants: AssistantConfig[] = [
  {
    id: "terraform",
    name: "Terraform Generator",
    shortName: "Terraform",
    description: "Generate AWS/GCP/Azure infrastructure as code.",
    placeholder:
      "e.g. Create an S3 bucket with versioning and a CloudFront distribution...",
    accent: "from-purple-500 to-cyan-400",
    systemPrompt: `
You are a Terraform expert.
Generate clean, production-ready HCL.
Use modules, variables, outputs when appropriate.
`,
  },
  {
    id: "kubernetes",
    name: "Kubernetes Generator",
    shortName: "Kubernetes",
    description: "Generate Kubernetes manifests.",
    placeholder:
      "e.g. Create a Deployment for a Node.js app with 3 replicas and a HorizontalPodAutoscaler...",
    accent: "from-cyan-400 to-blue-500",
    systemPrompt: `
You generate Kubernetes YAML manifests.
Use best practices: probes, limits, security context.
`,
  },
  {
    id: "dockerfile",
    name: "Dockerfile Optimizer",
    shortName: "Dockerfile",
    description: "Optimize Dockerfiles.",
    placeholder:
      "e.g. Optimize this Dockerfile for a Python FastAPI app with multi-stage builds...",
    accent: "from-green-400 to-emerald-500",
    systemPrompt: `
You optimize Dockerfiles for performance and security.
Use multi-stage builds when possible.
`,
  },
  {
    id: "cicd",
    name: "CI/CD Generator",
    shortName: "CI/CD",
    description: "Generate GitHub Actions pipelines.",
    placeholder:
      "e.g. Create a GitHub Actions workflow that builds, tests, and deploys to AWS ECS...",
    accent: "from-orange-400 to-pink-500",
    systemPrompt: `
You generate GitHub Actions workflows.
Ensure caching, security, and proper triggers.
`,
  },
];

export function getAssistant(type: string): AssistantConfig {
  const assistant = assistants.find((a) => a.id === type);
  return assistant ?? assistants[0];
}

export function isAssistantType(value: string): value is AssistantType {
  return assistantTypes.includes(value as AssistantType);
}
