const nodeOs = require("os");
const si = require("systeminformation");

let staticInfoCache = null;

async function getStaticInfo() {
  if (staticInfoCache) return staticInfoCache;
  const [os, cpu] = await Promise.all([si.osInfo(), si.cpu()]);
  const nodeCpus = nodeOs.cpus() || [];
  const nodeCpuModel = nodeCpus[0]?.model ? nodeCpus[0].model.trim() : "";
  const nodeCpuSpeed = nodeCpus[0]?.speed ? Number((nodeCpus[0].speed / 1000).toFixed(2)) : null;
  const siCpuModel = [cpu.manufacturer, cpu.brand].filter(Boolean).join(" ").trim();
  const osDistro = os.distro || (os.platform === "Windows" || process.platform === "win32" ? "Microsoft Windows" : nodeOs.type());

  staticInfoCache = {
    hostname: os.hostname || nodeOs.hostname(),
    platform: os.platform || nodeOs.platform(),
    osDistro,
    osRelease: os.release || nodeOs.release(),
    arch: os.arch || nodeOs.arch(),
    cpuManufacturer: cpu.manufacturer || "",
    cpuBrand: cpu.brand || "",
    cpuModel: siCpuModel || nodeCpuModel || "Unknown CPU",
    cpuCores: cpu.cores || nodeCpus.length || null,
    cpuPhysicalCores: cpu.physicalCores || null,
    cpuSpeed: cpu.speed || nodeCpuSpeed || null
  };
  return staticInfoCache;
}

async function collectMetrics() {
  const [load, mem, fs, time, staticInfo] = await Promise.all([
    si.currentLoad(),
    si.mem(),
    si.fsSize(),
    si.time(),
    getStaticInfo()
  ]);

  const rootDisk = fs.find(d => d.mount === "C:" || d.mount === "/") || fs[0];
  const totalMemory = mem.total || 1;
  const usedMemory = mem.active || (mem.total - mem.available);
  const memoryUsedGb = Number((usedMemory / 1024 ** 3).toFixed(2));
  const memoryTotalGb = Number((totalMemory / 1024 ** 3).toFixed(2));
  const diskUsedGb = rootDisk ? Number((rootDisk.used / 1024 ** 3).toFixed(2)) : 0;
  const diskTotalGb = rootDisk ? Number((rootDisk.size / 1024 ** 3).toFixed(2)) : 0;
  const diskAvailableGb = rootDisk ? Number(Math.max(0, (rootDisk.available ?? (rootDisk.size - rootDisk.used)) / 1024 ** 3).toFixed(2)) : 0;
  const disks = fs.map(d => ({
    fs: d.fs,
    mount: d.mount,
    type: d.type,
    use: Number((d.use || 0).toFixed(2)),
    usedGb: Number(((d.used || 0) / 1024 ** 3).toFixed(2)),
    totalGb: Number(((d.size || 0) / 1024 ** 3).toFixed(2)),
    availableGb: Number((Math.max(0, (d.available ?? (d.size - d.used)) || 0) / 1024 ** 3).toFixed(2))
  }));

  return {
    cpuUsage: Number((load.currentLoad || 0).toFixed(2)),
    memoryUsage: Number((usedMemory / totalMemory * 100).toFixed(2)),
    diskUsage: rootDisk ? Number(rootDisk.use.toFixed(2)) : 0,
    memoryUsedGb,
    memoryTotalGb,
    memoryAvailableGb: Number(Math.max(0, memoryTotalGb - memoryUsedGb).toFixed(2)),
    diskUsedGb,
    diskTotalGb,
    diskAvailableGb,
    diskMount: rootDisk ? rootDisk.mount : null,
    disks,
    hostname: staticInfo.hostname,
    platform: staticInfo.platform,
    osDistro: staticInfo.osDistro,
    osRelease: staticInfo.osRelease,
    arch: staticInfo.arch,
    cpuModel: staticInfo.cpuModel,
    cpuCores: staticInfo.cpuCores,
    cpuPhysicalCores: staticInfo.cpuPhysicalCores,
    cpuSpeed: staticInfo.cpuSpeed,
    uptimeSeconds: typeof time?.uptime === "number" ? time.uptime : 0
  };
}

module.exports = { collectMetrics };
