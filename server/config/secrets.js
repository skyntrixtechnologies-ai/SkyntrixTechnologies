// Secrets have no fallbacks: the server refuses to start without them.
const WEAK = /^(skyntrix|quickpark|change-?me)|secret-here|your[-_]/i;

export const secretProblems = (e = process.env) => {
  const problems = [];
  for (const name of ["JWT_SECRET", "REFRESH_TOKEN_SECRET"]) {
    const value = e[name] || "";
    if (value.length < 32 || WEAK.test(value)) problems.push(`${name} must be a random value of at least 32 characters.`);
  }
  if (e.JWT_SECRET && e.JWT_SECRET === e.REFRESH_TOKEN_SECRET) problems.push("JWT_SECRET and REFRESH_TOKEN_SECRET must differ.");
  return problems;
};

export const assertSecrets = () => {
  const problems = secretProblems();
  if (problems.length) {
    throw new Error(`Insecure configuration:\n- ${problems.join("\n- ")}\nGenerate one with: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`);
  }
};
