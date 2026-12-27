// Use a fresh opaque origin for every run. No parent DOM, shared storage or
// remote fetches. The frame creates and terminates its own dedicated worker.
function isolate() {
  window.onmessage = ({ ports, data }) => {
    if (!ports[0]) return;
    window.onmessage = null;
    const port = ports[0];
    const url = (source, type) =>
      URL.createObjectURL(new Blob([source], { type }));
    // Chromium blocks module workers in this opaque frame. Adapt only the pinned module wrapper for a classic worker.
    const loader = new TextDecoder()
      .decode(data.loader)
      .replace(
        "export default _createMicroPythonModule;export async function",
        "async function",
      )
      .replaceAll("import.meta.url", "self.location.href");
    const binaryURL = url(data.binary, "application/wasm");
    const script = `
      ${loader}
      onmessage=async ({data})=>{
        let output=""
        function write(bytes){
          if(output.length>=8000) throw Error("Output limit reached")
          output+=String.fromCharCode(bytes[0])
        }
        try{
          const mp=await loadMicroPython({url:"${binaryURL}",stdout:write,stderr:write,stdin:()=>null,linebuffer:false,heapsize:512*1024})
          mp.runPython(data)
        }catch(error){
          output+="\\n"+String(error).slice(0,2000)
        }
        postMessage(new TextDecoder().decode(Uint8Array.from(output,c=>c.charCodeAt(0))))
      }`;
    const worker = new Worker(url(script, "text/javascript"));
    function finish(text) {
      worker.terminate();
      port.postMessage(text);
    }
    worker.onerror = (e) =>
      finish(e.message || "This browser could not start the isolated worker.");
    worker.onmessage = (e) =>
      finish(
        typeof e.data === "string" ? e.data.slice(0, 10000) : "Invalid output",
      );
    port.onmessage = () => finish("Stopped.");
    worker.postMessage(data.code);
  };
}
const el = (id) => document.getElementById(id);
let cancel;
async function execute() {
  if (cancel) return;
  const code = el("scratch").value;
  if (!code.trim()) {
    el("resultPython").textContent = "Write a Python instruction first.";
    return;
  }
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.setAttribute("sandbox", "allow-scripts");
  const channel = new MessageChannel();
  const abort = new AbortController();
  let timer;
  function finish(message) {
    if (cancel !== finish) return;
    clearTimeout(timer);
    abort.abort();
    channel.port1.postMessage("stop");
    channel.port1.close();
    frame.remove();
    el("resultPython").textContent =
      message || "Finished without printed output. Try print(value).";
    el("execute").disabled = false;
    el("cancelRun").disabled = true;
    cancel = null;
  }
  cancel = finish;
  el("execute").disabled = true;
  el("cancelRun").disabled = false;
  el("resultPython").textContent = "Starting local MicroPython…";
  timer = setTimeout(
    () => finish("Loading timed out. Reconnect and try again."),
    20000,
  );
  try {
    const [loader, binary] = await Promise.all(
      ["mjs", "wasm"].map(async (ext) => {
        const path = "./runtime/micropython." + ext;
        const cache = await caches.open("cartographer-python-1.29.0-6");
        const cached = await cache.match(path);
        if (cached) return cached.arrayBuffer();
        const response = await fetch(path, { signal: abort.signal });
        if (!response.ok) throw Error();
        await cache.put(path, response.clone());
        return response.arrayBuffer();
      }),
    );
    if (cancel !== finish) return;
    channel.port1.onmessage = (e) => finish(e.data);
    frame.onload = () => {
      if (cancel !== finish) return;
      clearTimeout(timer);
      timer = setTimeout(
        () => finish("Stopped at three seconds. Check your loop condition."),
        3000,
      );
      frame.contentWindow.postMessage({ code, loader, binary }, "*", [
        channel.port2,
        loader,
        binary,
      ]);
    };
    frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src blob:"><script>(${isolate.toString()})()<\/script>`;
    document.body.append(frame);
  } catch {
    finish("Runtime unavailable. Use HTTPS and connect once to cache it.");
  }
}
el("execute").onclick = execute;
el("cancelRun").onclick = () => cancel?.("Stopped.");
el("copyAttempt").onclick = () => {
  el("scratch").value = el("answer").value;
};
window.addEventListener("pagehide", () => cancel?.("Stopped."));
