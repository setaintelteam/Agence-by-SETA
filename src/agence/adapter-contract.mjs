const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;
const MODES = new Set(["test", "simulation"]);

function uniqueStrings(value, field) {
  if (!Array.isArray(value) || value.some(item => typeof item !== "string" || !item.trim())) {
    throw new TypeError(`${field} must be an array of non-empty strings`);
  }
  if (new Set(value).size !== value.length) throw new TypeError(`${field} must not contain duplicates`);
  return [...value];
}

/** Immutable, exact-version adapter contract. No wildcard or range resolution. */
export function defineAdapterContract(adapter, { contractVersion = "1.0.0" } = {}) {
  if (!adapter || typeof adapter !== "object") throw new TypeError("adapter is required");
  if (typeof adapter.taskType !== "string" || !adapter.taskType.trim()) throw new TypeError("taskType is required");
  if (typeof adapter.version !== "string" || !SEMVER.test(adapter.version)) throw new TypeError("adapter version must be semantic version");
  if (typeof contractVersion !== "string" || !SEMVER.test(contractVersion)) throw new TypeError("contractVersion must be semantic version");
  if (typeof adapter.simulate !== "function") throw new TypeError("simulation handler is required");
  const supportedModes = uniqueStrings(adapter.supportedModes ?? ["simulation"], "supportedModes");
  if (!supportedModes.length || supportedModes.some(mode => !MODES.has(mode))) {
    throw new TypeError("supportedModes may contain only test and simulation");
  }
  const requiredCapabilities = uniqueStrings(adapter.requiredCapabilities ?? [], "requiredCapabilities");
  return Object.freeze({
    taskType: adapter.taskType,
    version: adapter.version,
    contractVersion,
    supportedModes: Object.freeze(supportedModes),
    requiredCapabilities: Object.freeze(requiredCapabilities)
  });
}

/** Registry resolves exact task, adapter, and contract versions only. */
export function createAdapterContractRegistry() {
  const contracts = new Map();
  return Object.freeze({
    register(adapter, options) {
      const contract = defineAdapterContract(adapter, options);
      const key = `${contract.taskType}@${contract.version}#${contract.contractVersion}`;
      if (contracts.has(key)) throw new Error(`adapter_contract_already_registered:${key}`);
      contracts.set(key, contract);
      return contract;
    },
    resolve({ taskType, version, contractVersion = "1.0.0" }) {
      const key = `${taskType}@${version}#${contractVersion}`;
      return contracts.get(key) ?? null;
    },
    list() { return [...contracts.values()].map(contract => ({ ...contract })); }
  });
}
