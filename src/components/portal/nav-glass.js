/* From Portal portal_theme.js. Motion follows the system preference. */
export function attachNavGlassDroplet(header, reduceMotion, signal) {
    let nav = null;
    let droplet = null;
    let navController = null;
    let resizeObserver = null;
    let raf = 0;
    let lastTime = 0;

    let visible = false;
    let initialized = false;
    let pointer = null;
    let keyboardFocus = false;
    let navDragging = false;

    let curX = 0;
    let curY = 5;
    let curW = 0;
    let curH = 28;
    let vx = 0;

    let targetX = 0;
    let targetY = 5;
    let targetW = 0;
    let targetH = 28;

    const isReducedMotion = () => {
      const motion = document.documentElement.dataset.portalMotion || "system";
      return motion === "reduced" || (motion === "system" && reduceMotion.matches);
    };

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

    const measureLink = link => {
      if (!nav || !link || !link.isConnected) return null;
      const label = link.querySelector(":scope > .portalModuleLinkLabel") || link;
      const navRect = nav.getBoundingClientRect();
      const rect = label.getBoundingClientRect();
      if (!(rect.width > 0 && rect.height > 0)) return null;
      const padX = 2;
      const padY = 1;
      return {
        x: rect.left - navRect.left + nav.scrollLeft - padX,
        y: rect.top - navRect.top + nav.scrollTop - padY,
        w: rect.width + padX * 2,
        h: rect.height + padY * 2,
      };
    };

    const paint = (sx, sy, skew, light) => {
      if (!droplet) return;
      droplet.style.setProperty("--lg-drop-x", `${curX.toFixed(2)}px`);
      droplet.style.setProperty("--lg-drop-y", `${curY.toFixed(2)}px`);
      droplet.style.setProperty("--lg-drop-w", `${Math.max(0, curW).toFixed(2)}px`);
      droplet.style.setProperty("--lg-drop-h", `${Math.max(0, curH).toFixed(2)}px`);
      droplet.style.setProperty("--lg-drop-sx", sx.toFixed(4));
      droplet.style.setProperty("--lg-drop-sy", sy.toFixed(4));
      droplet.style.setProperty("--lg-drop-skew", `${skew.toFixed(2)}deg`);
      droplet.style.setProperty("--lg-drop-light", `${light.toFixed(1)}%`);
      droplet.style.setProperty("--lg-drop-opacity", visible ? "1" : "0");
    };

    const stopLoop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      lastTime = 0;
    };

    const step = now => {
      raf = 0;
      if (!droplet || !droplet.isConnected) return;
      if (isReducedMotion()) {
        curX = targetX;
        curY = targetY;
        curW = targetW;
        curH = targetH;
        vx = 0;
        paint(1, 1, 0, 50);
        return;
      }
      const dt = lastTime ? clamp((now - lastTime) / 16.667, 0.35, 2.0) : 1;
      lastTime = now;

      const prevX = curX;
      const followRate = 0.30;
      const stepAlpha = 1 - Math.exp(-followRate * dt);
      curX += (targetX - curX) * stepAlpha;
      curW += (targetW - curW) * stepAlpha;
      curY += (targetY - curY) * Math.min(1, 0.42 * dt);
      curH += (targetH - curH) * Math.min(1, 0.42 * dt);

      const rawVx = (curX - prevX) / dt;
      vx += (rawVx - vx) * Math.min(1, 0.48 * dt);
      const speed = Math.min(Math.abs(vx), 40);
      const stretch = Math.min(0.28, speed * 0.0085);
      const sx = 1 + stretch;
      const sy = 1 / Math.sqrt(sx);
      const skew = clamp(-vx * 0.28, -9, 9);
      const light = clamp(50 + vx * 1.6, 16, 84);

      paint(sx, sy, skew, light);

      const settled = Math.abs(targetX - curX) < 0.08
        && Math.abs(targetW - curW) < 0.08
        && Math.abs(targetY - curY) < 0.08
        && Math.abs(targetH - curH) < 0.08
        && Math.abs(vx) < 0.06;
      if (!settled) {
        raf = requestAnimationFrame(step);
      } else {
        curX = targetX;
        curY = targetY;
        curW = targetW;
        curH = targetH;
        vx = 0;
        paint(1, 1, 0, 50);
        lastTime = 0;
      }
    };

    const wake = () => {
      if (isReducedMotion()) {
        stopLoop();
        curX = targetX;
        curY = targetY;
        curW = targetW;
        curH = targetH;
        vx = 0;
        paint(1, 1, 0, 50);
        return;
      }
      if (!raf) raf = requestAnimationFrame(step);
    };

    const setTargetBox = (box, immediate) => {
      if (!box) return;
      targetX = box.x;
      targetY = box.y;
      targetW = box.w;
      targetH = box.h;
      if (!initialized || immediate || !visible || isReducedMotion()) {
        curX = box.x;
        curY = box.y;
        curW = box.w;
        curH = box.h;
        vx = 0;
        initialized = true;
      }
      visible = true;
      if (immediate || isReducedMotion()) {
        stopLoop();
        paint(1, 1, 0, 50);
      } else {
        wake();
      }
    };

    const syncRestingTarget = immediate => {
      if (!nav || !droplet) return;
      // Re-hit-test after scrolling, reordering or layout changes. Keeping a
      // hovered DOM node would leave the lens on an item no longer under the
      // pointer; focus events from a click must not override pointer tracking.
      const hit = pointer ? document.elementFromPoint(pointer.x, pointer.y) : null;
      const hovered = hit?.closest?.(".portalModuleLink[data-module-link]");
      const focused = keyboardFocus ? document.activeElement?.closest?.(".portalModuleLink[data-module-link]") : null;
      const active = (hovered?.parentElement === nav ? hovered : null)
        || (focused?.parentElement === nav ? focused : null)
        || nav.querySelector(":scope > .portalModuleLink.active");
      const box = active ? measureLink(active) : null;
      if (box) {
        setTargetBox(box, immediate);
      } else {
        visible = false;
        initialized = false;
        stopLoop();
        paint(1, 1, 0, 50);
      }
    };

    const unmountNav = () => {
      stopLoop();
      navController?.abort();
      navController = null;
      resizeObserver?.disconnect();
      resizeObserver = null;
      if (nav) delete nav.dataset.lgDropletReady;
      droplet?.remove();
      droplet = null;
      nav = null;
      visible = false;
      initialized = false;
      pointer = null;
      keyboardFocus = false;
      navDragging = false;
    };

    const mountNav = candidate => {
      if (!candidate || candidate === nav) return;
      unmountNav();
      nav = candidate;
      droplet = document.createElement("span");
      droplet.className = "portalNavGlassDroplet";
      droplet.setAttribute("aria-hidden", "true");
      // Append at the end so portal_nav.js applyItemOrder(root.firstElementChild)
      // stays completely untouched.
      nav.append(droplet);
      nav.dataset.lgDropletReady = "true";

      navController = new AbortController();
      const passiveOpts = { passive: true, signal: navController.signal };
      const trackPointer = event => {
        if (event.pointerType === "touch") return;
        const hit = document.elementFromPoint(event.clientX, event.clientY);
        const inside = hit && nav.contains(hit);
        const needsSync = inside || pointer || keyboardFocus;
        pointer = inside ? { x: event.clientX, y: event.clientY } : null;
        keyboardFocus = false;
        if (needsSync) syncRestingTarget(false);
      };
      const resetInteraction = () => {
        pointer = null;
        keyboardFocus = false;
        navDragging = false;
        syncRestingTarget(false);
      };
      document.addEventListener("pointermove", trackPointer, passiveOpts);
      document.addEventListener("pointerdown", trackPointer, passiveOpts);
      nav.addEventListener("pointerleave", () => {
        pointer = null;
        syncRestingTarget(false);
      }, passiveOpts);
      document.addEventListener("keydown", event => {
        if (!["Tab", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        pointer = null;
        keyboardFocus = true;
        syncRestingTarget(false);
      }, passiveOpts);
      nav.addEventListener("focusin", () => syncRestingTarget(false), passiveOpts);
      nav.addEventListener("focusout", () => {
        // Wait until focus has reached its destination before choosing a target.
        queueMicrotask(() => { if (nav) syncRestingTarget(false); });
      }, passiveOpts);
      nav.addEventListener("dragstart", event => {
        const link = event.target.closest?.(".portalModuleLink[data-module-link]");
        navDragging = link?.parentElement === nav;
        if (navDragging) trackPointer(event);
      }, passiveOpts);
      document.addEventListener("dragover", event => {
        if (navDragging) trackPointer(event);
      }, passiveOpts);
      const finishDrag = event => {
        if (!navDragging) return;
        navDragging = false;
        trackPointer(event);
      };
      document.addEventListener("dragend", finishDrag, passiveOpts);
      document.addEventListener("drop", finishDrag, passiveOpts);
      window.addEventListener("pointercancel", () => {
        // Native HTML dragging cancels pointer events, then uses dragover.
        if (!navDragging) resetInteraction();
      }, passiveOpts);
      window.addEventListener("blur", resetInteraction, passiveOpts);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) resetInteraction();
      }, passiveOpts);
      nav.addEventListener("scroll", () => {
        if (visible) syncRestingTarget(true);
      }, passiveOpts);

      if (window.ResizeObserver) {
        resizeObserver = new ResizeObserver(() => syncRestingTarget(true));
        resizeObserver.observe(nav);
      }

      syncRestingTarget(true);
    };

    const ensureMounted = () => {
      const candidate = header.querySelector(".portalModuleNav");
      if (!candidate) {
        unmountNav();
        return;
      }
      if (candidate !== nav) {
        mountNav(candidate);
      } else {
        if (droplet && !droplet.isConnected) nav.append(droplet);
        syncRestingTarget(false);
      }
    };

    const observer = new MutationObserver(() => ensureMounted());
    observer.observe(header, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class"],
    });

    reduceMotion.addEventListener("change", () => syncRestingTarget(true), { signal });
    ensureMounted();

    return () => {
      observer.disconnect();
      unmountNav();
    };
  }
