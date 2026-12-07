import { useCallback, useEffect, useRef, useState } from "react";

type Reply = { ready?: boolean; release?: string; reason?: string };
type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function workerRequest(
  worker: ServiceWorker,
  type: "status" | "repair" | "apply",
) {
  return new Promise<Reply>((resolve) => {
    const channel = new MessageChannel();
    const timer = window.setTimeout(() => {
      channel.port1.close();
      resolve({
        reason: "The offline operation did not finish. Please try again.",
      });
    }, 12_000);
    channel.port1.onmessage = (event: MessageEvent<Reply>) => {
      window.clearTimeout(timer);
      channel.port1.close();
      resolve(event.data);
    };
    worker.postMessage({ type }, [channel.port2]);
  });
}

export function useOffline() {
  const [state, setState] = useState<
    "unknown" | "unprepared" | "preparing" | "ready" | "unavailable"
  >("unknown");
  const [waiting, setWaiting] = useState(false);
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState("");
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [installationHelp, setInstallationHelp] = useState("");
  const applyingRef = useRef(false);
  const registration = useRef<ServiceWorkerRegistration | undefined>(undefined);
  const watched = useRef<WeakSet<ServiceWorkerRegistration>>(new WeakSet());
  const refresh = useCallback(async () => {
    const serviceWorker = navigator.serviceWorker;
    const worker = serviceWorker.controller;
    setWaiting(!!registration.current?.waiting && !!worker);
    if (!worker) {
      setState(registration.current?.installing ? "preparing" : "unprepared");
      return;
    }
    const status = await workerRequest(worker, "status");
    setState(status.ready ? "ready" : "unprepared");
  }, []);

  const observe = useCallback(
    (next: ServiceWorkerRegistration) => {
      registration.current = next;
      if (!watched.current.has(next)) {
        watched.current.add(next);
        const watch = () => {
          const candidate = next.installing;
          if (candidate)
            candidate.addEventListener("statechange", () => {
              if (candidate.state === "redundant" && !next.waiting) {
                setMessage(
                  "The new download did not finish. Existing saved data is unchanged.",
                );
              }
              void refresh();
            });
          void refresh();
        };
        next.addEventListener("updatefound", watch);
        watch();
      }
    },
    [refresh],
  );

  useEffect(() => {
    const receivePrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const installedEvent = () => {
      setInstalled(true);
      setPrompt(null);
    };
    const controllerChange = () => {
      if (applyingRef.current) location.reload();
      else void refresh();
    };
    const foreground = () => {
      if (document.visibilityState === "visible" && registration.current) {
        void refresh();
        if (navigator.onLine)
          void registration.current.update().catch(() => {});
      }
    };
    queueMicrotask(() => {
      setInstalled(
        matchMedia("(display-mode: standalone)").matches ||
          !!(navigator as Navigator & { standalone?: boolean }).standalone,
      );
      const ios =
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
      setInstallationHelp(
        ios
          ? "In iPhone or iPad Safari, open the Share menu and choose Add to Home Screen."
          : "Use Install or Add to Home Screen in your browser menu when available.",
      );
      if (!("serviceWorker" in navigator)) {
        setState("unavailable");
        return;
      }
      void navigator.serviceWorker
        .getRegistration()
        .then((registered) => {
          if (registered) observe(registered);
          else setState("unprepared");
        })
        .catch(() => setState("unavailable"));
    });
    window.addEventListener("beforeinstallprompt", receivePrompt);
    window.addEventListener("appinstalled", installedEvent);
    navigator.serviceWorker?.addEventListener(
      "controllerchange",
      controllerChange,
    );
    document.addEventListener("visibilitychange", foreground);
    return () => {
      window.removeEventListener("beforeinstallprompt", receivePrompt);
      window.removeEventListener("appinstalled", installedEvent);
      navigator.serviceWorker?.removeEventListener(
        "controllerchange",
        controllerChange,
      );
      document.removeEventListener("visibilitychange", foreground);
    };
  }, [observe, refresh]);

  async function prepare() {
    setState("preparing");
    setMessage("");
    try {
      if (!registration.current)
        observe(
          await navigator.serviceWorker.register("/sw.js", {
            updateViaCache: "none",
          }),
        );
      const worker = navigator.serviceWorker.controller;
      if (worker) {
        const result = await workerRequest(worker, "repair");
        setState(result.ready ? "ready" : "unprepared");
        if (result.reason) setMessage(result.reason);
      }
    } catch {
      setState("unprepared");
      setMessage(
        "Offline preparation could not finish. Reconnect and try again.",
      );
    }
  }

  async function check() {
    setMessage("");
    try {
      await registration.current?.update();
      await refresh();
    } catch {
      setMessage(
        "Could not check for updates. The current application is still available.",
      );
    }
  }

  async function apply() {
    const worker = registration.current?.waiting;
    if (!worker || applyingRef.current) return;
    applyingRef.current = true;
    setApplying(true);
    const result = await workerRequest(worker, "apply");
    if (!result.ready) {
      applyingRef.current = false;
      setApplying(false);
      setMessage(result.reason ?? "The update is still waiting.");
    }
  }

  async function install() {
    if (!prompt) return;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "dismissed")
        setMessage("Installation was dismissed.");
    } catch {
      setMessage(
        "The install prompt is unavailable. You can check your browser menu.",
      );
    } finally {
      setPrompt(null);
    }
  }

  return {
    state,
    waiting,
    applying,
    message,
    installed,
    installationHelp,
    canInstall: !!prompt,
    prepare,
    check,
    apply,
    install,
  };
}
