const { AIProviderFactory } = require("../src/services/ai/providers/aiProviderFactory");
const BaseAIProvider = require("../src/services/ai/providers/baseAIProvider");
const MockAIProvider = require("../src/services/ai/providers/mockAIProvider");

describe("AIProviderFactory (Strategy & Factory Pattern)", () => {
  it("resolves default provider and supports mock provider execution", async () => {
    const factory = new AIProviderFactory();
    factory.setActiveProvider("mock");

    const provider = factory.getProvider();
    expect(provider).toBeInstanceOf(MockAIProvider);

    const text = await provider.generate("Summarize my physics notes");
    expect(text).toContain("Mock AI Response");

    const json = await provider.generateJSON("Plan study session");
    expect(json.status).toBe("mock_success");
  });

  it("supports dynamic registration of new AI providers at runtime (Open/Closed Principle)", async () => {
    const factory = new AIProviderFactory();

    class CustomClaudeProvider extends BaseAIProvider {
      constructor() {
        super("claude");
      }

      async generate(prompt) {
        return `Claude: ${prompt}`;
      }
    }

    factory.register("claude", new CustomClaudeProvider());
    factory.setActiveProvider("claude");

    const activeProvider = factory.getProvider();
    expect(activeProvider.name).toBe("claude");

    const response = await activeProvider.generate("Explain entropy");
    expect(response).toBe("Claude: Explain entropy");
  });
});
