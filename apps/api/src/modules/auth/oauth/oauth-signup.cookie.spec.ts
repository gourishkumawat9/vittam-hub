import { rememberSignupPersona, signupPersonaFrom, takeSignupPersona } from "./oauth-signup.cookie";

describe("signupPersonaFrom", () => {
  const opened = process.env.SIGNUP_OPEN_ROLES;
  afterEach(() => {
    if (opened === undefined) delete process.env.SIGNUP_OPEN_ROLES;
    else process.env.SIGNUP_OPEN_ROLES = opened;
  });

  it("by default, accepts every persona that can sign up", () => {
    delete process.env.SIGNUP_OPEN_ROLES;
    for (const persona of ["STUDENT", "EXPLORER", "STARTUP_FOUNDER", "INVESTMENT_FIRM", "MENTOR", "INCUBATOR", "INSTITUTION"]) {
      expect(signupPersonaFrom(persona)).toBe(persona);
    }
  });

  it("refuses a persona whose sign-up is closed", () => {
    process.env.SIGNUP_OPEN_ROLES = "FOUNDER";
    expect(signupPersonaFrom("STUDENT")).toBe("STUDENT");
    expect(signupPersonaFrom("STARTUP_FOUNDER")).toBe("STARTUP_FOUNDER");
    expect(signupPersonaFrom("INVESTMENT_FIRM")).toBeUndefined();
    expect(signupPersonaFrom("MENTOR")).toBeUndefined();
    expect(signupPersonaFrom("INSTITUTION")).toBeUndefined();
  });

  it("accepts a persona whose role has been opened", () => {
    process.env.SIGNUP_OPEN_ROLES = "FOUNDER,INVESTOR";
    expect(signupPersonaFrom("INVESTMENT_FIRM")).toBe("INVESTMENT_FIRM");
    expect(signupPersonaFrom("MENTOR")).toBeUndefined();
  });

  it("ignores anything else", () => {
    expect(signupPersonaFrom("ADMIN")).toBeUndefined();
    expect(signupPersonaFrom(["STUDENT"])).toBeUndefined();
    expect(signupPersonaFrom(undefined)).toBeUndefined();
  });
});

describe("remembering the account type across the provider's round trip", () => {
  const response = () => ({ cookie: jest.fn(), clearCookie: jest.fn() });
  const opened = process.env.SIGNUP_OPEN_ROLES;
  beforeAll(() => {
    process.env.SIGNUP_OPEN_ROLES = "FOUNDER,MENTOR";
  });
  afterAll(() => {
    if (opened === undefined) delete process.env.SIGNUP_OPEN_ROLES;
    else process.env.SIGNUP_OPEN_ROLES = opened;
  });

  it("keeps the persona from the sign-up button and hands it to the callback once", () => {
    const res = response();
    rememberSignupPersona({ query: { persona: "MENTOR" }, cookies: {} } as never, res as never, true);
    expect(res.cookie).toHaveBeenCalledWith("vh_oauth_signup", "MENTOR", expect.objectContaining({ httpOnly: true, secure: true, path: "/v1/auth" }));

    const callbackRes = response();
    expect(takeSignupPersona({ cookies: { vh_oauth_signup: "MENTOR" } } as never, callbackRes as never)).toBe("MENTOR");
    expect(callbackRes.clearCookie).toHaveBeenCalledWith("vh_oauth_signup", { path: "/v1/auth" });
  });

  it("forgets an earlier choice when a sign-in starts from the login page", () => {
    const res = response();
    rememberSignupPersona({ query: {}, cookies: { vh_oauth_signup: "MENTOR" } } as never, res as never, true);
    expect(res.cookie).not.toHaveBeenCalled();
    expect(res.clearCookie).toHaveBeenCalledWith("vh_oauth_signup", { path: "/v1/auth" });
  });
});
