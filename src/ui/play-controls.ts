/** Optional visible controls exercise the same held inputs as the keyboard.
 * Enable with ?controls=1. No teleport or state mutation is exposed. */
export class PlayControls {
  readonly keys = new Set<string>();
  private root: HTMLElement;
  private active = new Map<number, string>();
  private readonly release = (e: PointerEvent) => {
    const key = this.active.get(e.pointerId);
    this.active.delete(e.pointerId);
    if (key && ![...this.active.values()].includes(key)) this.keys.delete(key);
    this.paint();
  };
  private readonly blur = () => this.clear();
  constructor(action: (id: string) => void) {
    this.root = document.createElement("nav");
    this.root.id = "play-controls";
    this.root.setAttribute("aria-label", "Optional movement controls");
    this.root.innerHTML = `<small>WALK / HELM</small><div class="direction-pad"><button data-key="w" aria-label="Move up or sail forward">↑</button><button data-key="a" aria-label="Move left or steer left">←</button><button data-key="s" aria-label="Move down or brake and reverse">↓</button><button data-key="d" aria-label="Move right or steer right">→</button></div><button data-control-action="interact" aria-label="Interact or board">E</button><button data-control-action="fish" aria-label="Cast or put away rod">F</button>`;
    this.root.addEventListener("pointerdown", (e) => {
      const button = (e.target as HTMLElement).closest<HTMLButtonElement>(
        "button",
      );
      if (!button) return;
      e.preventDefault();
      const key = button.dataset.key;
      if (key) {
        this.active.set(e.pointerId, key);
        this.keys.add(key);
        button.setPointerCapture(e.pointerId);
        this.paint();
      } else action(button.dataset.controlAction!);
    });
    // Assistive keyboard activation behaves like a short movement press.
    this.root.addEventListener("keydown", (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      const b = e.target as HTMLButtonElement;
      if (!b.dataset.key && !b.dataset.controlAction) return;
      e.preventDefault();
      e.stopPropagation();
      if (b.dataset.key) this.keys.add(b.dataset.key);
      else if (!e.repeat) action(b.dataset.controlAction!);
      this.paint();
    });
    this.root.addEventListener("keyup", (e) => {
      const key = (e.target as HTMLButtonElement).dataset.key;
      if (key) this.keys.delete(key);
      this.paint();
    });
    this.root.addEventListener("focusout", this.blur);
    this.root.addEventListener("lostpointercapture", this.release);
    window.addEventListener("pointerup", this.release);
    window.addEventListener("pointercancel", this.release);
    window.addEventListener("blur", this.blur);
    document.querySelector("#ui")!.append(this.root);
  }
  private paint() {
    for (const b of this.root.querySelectorAll<HTMLButtonElement>("[data-key]"))
      b.setAttribute("aria-pressed", String(this.keys.has(b.dataset.key!)));
  }
  clear() {
    this.active.clear();
    this.keys.clear();
    this.paint();
  }
  setPaused(paused: boolean) {
    this.root.hidden = paused;
    if (paused) this.clear();
  }
  dispose() {
    this.clear();
    window.removeEventListener("pointerup", this.release);
    window.removeEventListener("pointercancel", this.release);
    window.removeEventListener("blur", this.blur);
    this.root.remove();
  }
}
