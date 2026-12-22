import { StartupPublisher } from "./startup.publisher";

/**
 * Publishing replaces the stored team with the one in the draft, so a team
 * section that can't be read must stop the publish, never count as "no team".
 */
describe("StartupPublisher: the team section", () => {
  const startupInfo = {
    name: "Hostel Meals",
    tagline: "Cheaper breakfasts for hostel students",
    description: "We plan and deliver simple breakfasts to hostel students.",
    stage: "IDEA",
    productStatus: "CONCEPT",
    revenueStatus: "NONE",
    fundingStatus: "BOOTSTRAPPED",
    registrationStatus: "NOT_REGISTERED",
    industry: "FOODTECH",
    headquarters: "Jaipur, India",
  };
  const personalDetails = { fullName: "Asha Rao", mobileNumber: "9876543210", city: "Jaipur" };
  const cofounder = { category: "COFOUNDER", fullName: "Ravi Iyer", role: "Product" };

  function publishWith(team: unknown) {
    const createMany = jest.fn();
    const table = () => ({ findUnique: jest.fn().mockResolvedValue(null), upsert: jest.fn().mockResolvedValue({ id: "s1" }), update: jest.fn(), deleteMany: jest.fn(), createMany });
    const tx = new Proxy({} as Record<string, ReturnType<typeof table>>, { get: (tables, name: string) => (tables[name] ??= table()) });
    const prisma = {
      startup: { findUnique: jest.fn().mockResolvedValue({ id: "s1", slug: "hostel-meals", traction: null }) },
      $transaction: (work: (db: unknown) => unknown) => work(tx),
    };
    const publisher = new StartupPublisher(prisma as never, { emit: jest.fn() } as never, {} as never);
    return { createMany, result: publisher.publish("u1", { startupInfo, personalDetails, team } as never, {}) };
  }

  it("ignores a row left blank and keeps the rest of the team", async () => {
    const { createMany, result } = publishWith({ members: [cofounder, { category: "FOUNDER", fullName: "", role: "" }], teamSize: 2 });
    await result;
    expect(createMany).toHaveBeenCalledWith({ data: [expect.objectContaining({ fullName: "Ravi Iyer" })] });
  });

  it("names the field instead of dropping everyone when a member is half filled in", async () => {
    const { createMany, result } = publishWith({ members: [cofounder, { category: "FOUNDER", fullName: "Meera", role: "" }] });
    await expect(result).rejects.toThrow("members.1.role");
    expect(createMany).not.toHaveBeenCalled();
  });

  it("publishes without a team when the step was skipped", async () => {
    const { createMany, result } = publishWith(undefined);
    await result;
    expect(createMany).not.toHaveBeenCalled();
  });
});
