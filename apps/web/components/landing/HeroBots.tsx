"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Mascot, type MascotColor } from "@/components/Mascot";

type BotState = "walk" | "idle" | "talk" | "fall" | "jump";

type Bot = {
  group: THREE.Group;
  body: THREE.Mesh;
  feet: [THREE.Mesh, THREE.Mesh];
  eyes: [THREE.Mesh, THREE.Mesh];
  bubble: THREE.Sprite;
  bubbleCanvas: HTMLCanvasElement;
  bubbleTexture: THREE.CanvasTexture;
  bubbleText: string;
  state: BotState;
  timer: number;
  phase: number;
  x: number;
  targetX: number;
  dir: number;
  speed: number;
  baseScale: number;
  fallDir: number;
  jumpTime: number;
  hovered: boolean;
  color: MascotColor;
};

const CREW: Array<{
  color: MascotColor;
  hex: number;
  accent: number;
  left: number;
  width: number;
  height: number;
  rotate: number;
}> = [
  {
    color: "cream",
    hex: 0xf1e9da,
    accent: 0xbdb3a4,
    left: 14,
    width: 116,
    height: 140,
    rotate: -5,
  },
  { color: "sage", hex: 0xa9c49a, accent: 0x6f8f62, left: 140, width: 104, height: 118, rotate: 4 },
  {
    color: "blue",
    hex: 0x6d86ff,
    accent: 0x394ab8,
    left: 256,
    width: 126,
    height: 164,
    rotate: -3,
  },
  {
    color: "honey",
    hex: 0xe8c47a,
    accent: 0xb58c43,
    left: 394,
    width: 112,
    height: 132,
    rotate: 6,
  },
  { color: "lav", hex: 0xb9a7e8, accent: 0x7c68b8, left: 516, width: 100, height: 150, rotate: -4 },
];

const LINES = [
  "Checking the vendor…",
  "PO matched.",
  "No duplicates.",
  "One more signature.",
  "Hashing the close…",
  "Address history is clear.",
  "Policy says review.",
  "I'm okay.",
  "The books balance.",
  "Root anchored.",
];

function drawBubble(canvas: HTMLCanvasElement, text: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const pad = 18;
  const radius = 34;
  const boxW = w - pad * 2;
  const boxH = 118;
  ctx.fillStyle = "rgba(244, 241, 234, 0.97)";
  ctx.strokeStyle = "rgba(22, 23, 26, 0.16)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(pad, pad, boxW, boxH, radius);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w / 2 - 20, pad + boxH);
  ctx.lineTo(w / 2 + 20, pad + boxH);
  ctx.lineTo(w / 2, pad + boxH + 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#16171a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const maxWidth = boxW - 44;
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  ctx.font = "500 30px system-ui, sans-serif";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  const startY = pad + boxH / 2 - (lines.length - 1) * 19;
  lines.forEach((entry, index) => {
    ctx.fillText(entry, w / 2, startY + index * 38);
  });
}

function makeBot(
  color: MascotColor,
  hex: number,
  accent: number,
  x: number,
  baseScale: number,
): Bot {
  const group = new THREE.Group();
  group.position.set(x, 0, 0);
  group.scale.setScalar(baseScale);

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: hex,
    roughness: 0.62,
    metalness: 0.02,
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 22), bodyMaterial);
  body.scale.set(1, 1.18, 0.95);
  body.position.y = 0.72;
  body.castShadow = true;
  group.add(body);

  const highlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 }),
  );
  highlight.scale.set(1.4, 1, 0.3);
  highlight.position.set(-0.2, 1.06, 0.48);
  group.add(highlight);

  const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x171614, roughness: 0.35 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), eyeMaterial);
  eyeL.position.set(-0.2, 0.8, 0.55);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.2;
  group.add(eyeL, eyeR);

  const glintMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const glintL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), glintMaterial);
  glintL.position.set(-0.18, 0.83, 0.61);
  const glintR = glintL.clone();
  glintR.position.x = 0.22;
  group.add(glintL, glintR);

  const blushMaterial = new THREE.MeshBasicMaterial({
    color: 0xf0a08c,
    transparent: true,
    opacity: 0.55,
  });
  const blushL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), blushMaterial);
  blushL.scale.set(1.5, 0.7, 0.2);
  blushL.position.set(-0.38, 0.64, 0.49);
  const blushR = blushL.clone();
  blushR.position.x = 0.38;
  group.add(blushL, blushR);

  const footMaterial = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.7 });
  const footL = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), footMaterial);
  footL.scale.set(1.1, 0.7, 1.5);
  footL.position.set(-0.23, 0.12, 0.12);
  const footR = footL.clone();
  footR.position.x = 0.23;
  group.add(footL, footR);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1, 0.55, 1);
  shadow.position.y = 0.005;
  group.add(shadow);

  const bubbleCanvas = document.createElement("canvas");
  bubbleCanvas.width = 512;
  bubbleCanvas.height = 190;
  const bubbleTexture = new THREE.CanvasTexture(bubbleCanvas);
  bubbleTexture.colorSpace = THREE.SRGBColorSpace;
  const bubble = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: bubbleTexture, transparent: true, depthTest: false }),
  );
  bubble.scale.set(1.9, 0.72, 1);
  bubble.position.set(0, 1.92, 0.2);
  bubble.visible = false;
  group.add(bubble);

  return {
    group,
    body,
    feet: [footL, footR],
    eyes: [eyeL, eyeR],
    bubble,
    bubbleCanvas,
    bubbleTexture,
    bubbleText: "",
    state: "idle",
    timer: 1 + Math.random() * 2,
    phase: Math.random() * Math.PI * 2,
    x,
    targetX: x,
    dir: Math.random() < 0.5 ? -1 : 1,
    speed: 0.5 + Math.random() * 0.3,
    baseScale,
    fallDir: 1,
    jumpTime: 0,
    hovered: false,
    color,
  };
}

function say(bot: Bot, text: string) {
  bot.bubbleText = text;
  drawBubble(bot.bubbleCanvas, text);
  bot.bubbleTexture.needsUpdate = true;
  bot.bubble.visible = true;
}

function hideBubble(bot: Bot) {
  bot.bubble.visible = false;
}

export function HeroBots() {
  const containerRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    try {
      const scene = new THREE.Scene();
      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.style.position = "absolute";
      renderer.domElement.style.inset = "0";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      container.appendChild(renderer.domElement);
      if (fallbackRef.current) fallbackRef.current.style.display = "none";

      let viewHeight = container.clientWidth < 720 ? 4.4 : 5.2;
      let aspect = container.clientWidth / Math.max(container.clientHeight, 1);
      const camera = new THREE.OrthographicCamera(
        (-viewHeight * aspect) / 2,
        (viewHeight * aspect) / 2,
        viewHeight / 2,
        -viewHeight / 2,
        0.1,
        100,
      );
      camera.position.set(0, 1.6, 10);
      camera.lookAt(0, 1.6, 0);

      scene.add(new THREE.HemisphereLight(0xfff4e0, 0x15161a, 1.4));
      const key = new THREE.DirectionalLight(0xfff1dd, 2.4);
      key.position.set(3, 6, 4);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0x6d86ff, 0.7);
      fill.position.set(-4, 2, -3);
      scene.add(fill);

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 0.012),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1 }),
      );
      floor.position.y = 0.002;
      scene.add(floor);

      const span = Math.min(2.6, (viewHeight * aspect) / 2 - 0.55);
      const bots: Bot[] = CREW.map((member, index) => {
        const x = botsX(index, span);
        return makeBot(member.color, member.hex, member.accent, x, 0.74);
      });
      bots.forEach((bot) => scene.add(bot.group));

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2(-10, -10);
      let hovered: Bot | null = null;
      let running = true;
      let nextFall = 7 + Math.random() * 6;
      const clock = new THREE.Clock();

      function botsX(index: number, range: number) {
        if (index === 0) return -range;
        if (index === 1) return -range * 0.5;
        if (index === 2) return 0;
        if (index === 3) return range * 0.5;
        return range;
      }

      function resize() {
        if (!container) return;
        const width = container.clientWidth;
        const height = Math.max(container.clientHeight, 1);
        aspect = width / height;
        viewHeight = width < 720 ? 4.4 : 5.2;
        camera.left = (-viewHeight * aspect) / 2;
        camera.right = (viewHeight * aspect) / 2;
        camera.top = viewHeight / 2;
        camera.bottom = -viewHeight / 2;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      }

      resize();
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(container);

      const intersection = new IntersectionObserver(
        (entries) => {
          running = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 },
      );
      intersection.observe(container);

      const onVisibility = () => {
        if (document.hidden) running = false;
        else running = true;
      };
      document.addEventListener("visibilitychange", onVisibility);

      function chooseNext(bot: Bot) {
        const roll = Math.random();
        if (roll < 0.45) {
          bot.state = "walk";
          bot.targetX = (Math.random() * 2 - 1) * span;
          bot.dir = Math.sign(bot.targetX - bot.x) || 1;
          bot.timer = 2.2 + Math.random() * 2;
        } else if (roll < 0.72) {
          bot.state = "idle";
          bot.timer = 0.9 + Math.random() * 1.2;
        } else {
          bot.state = "talk";
          bot.timer = 3.2;
          say(bot, LINES[Math.floor(Math.random() * LINES.length)]);
        }
      }

      function updateBot(bot: Bot, dt: number, time: number) {
        bot.timer -= dt;
        if (bot.timer <= 0) {
          if (bot.state === "talk" || bot.state === "fall" || bot.state === "jump") {
            hideBubble(bot);
            bot.state = "idle";
            bot.timer = 1 + Math.random() * 1.6;
          } else {
            chooseNext(bot);
          }
        }

        const scaleTarget = bot.hovered ? bot.baseScale * 1.06 : bot.baseScale;
        bot.group.scale.x += (scaleTarget - bot.group.scale.x) * Math.min(1, dt * 8);
        bot.group.scale.y = bot.group.scale.x;
        bot.group.scale.z = bot.group.scale.x;

        if (bot.state === "walk") {
          bot.x += bot.dir * bot.speed * dt;
          if (Math.abs(bot.x - bot.targetX) < 0.08) {
            bot.x = bot.targetX;
            chooseNext(bot);
          }
          bot.x = Math.max(-span, Math.min(span, bot.x));
          bot.group.position.x = bot.x;
          bot.group.position.y = Math.abs(Math.sin(time * 7 + bot.phase)) * 0.045;
          bot.group.rotation.y = bot.dir * 0.22;
          bot.group.rotation.z = Math.sin(time * 7 + bot.phase) * 0.035;
          bot.feet[0].position.z = 0.12 + Math.sin(time * 7 + bot.phase) * 0.12;
          bot.feet[1].position.z = 0.12 - Math.sin(time * 7 + bot.phase) * 0.12;
        } else if (bot.state === "idle") {
          bot.group.position.y = Math.sin(time * 2 + bot.phase) * 0.022;
          bot.group.rotation.y = Math.sin(time * 0.8 + bot.phase) * 0.24;
          bot.group.rotation.z = Math.sin(time * 1.5 + bot.phase) * 0.018;
          bot.feet[0].position.z = 0.12;
          bot.feet[1].position.z = 0.12;
        } else if (bot.state === "talk") {
          bot.group.position.y = Math.sin(time * 3 + bot.phase) * 0.03;
          bot.group.rotation.y += (0 - bot.group.rotation.y) * Math.min(1, dt * 4);
          bot.group.rotation.z = Math.sin(time * 3 + bot.phase) * 0.02;
          bot.feet[0].position.z = 0.12;
          bot.feet[1].position.z = 0.12;
        } else if (bot.state === "fall") {
          const progress = 1 - Math.max(0, bot.timer) / 2.4;
          const down = progress < 0.35;
          const angle = down ? (progress / 0.35) * 1.35 : (1 - (progress - 0.35) / 0.65) * 1.35;
          bot.group.rotation.z = bot.fallDir * angle;
          bot.group.position.y = down
            ? Math.min(0.12, (progress / 0.35) * 0.12)
            : 0.12 * (1 - (progress - 0.35) / 0.65);
          bot.group.rotation.y = 0;
        } else if (bot.state === "jump") {
          bot.jumpTime += dt;
          const progress = Math.min(1, bot.jumpTime / 0.7);
          bot.group.position.y = Math.sin(progress * Math.PI) * 0.55;
          bot.group.rotation.z = Math.sin(progress * Math.PI * 2) * 0.06;
          if (progress >= 1) {
            bot.state = "idle";
            bot.timer = 1 + Math.random();
            bot.jumpTime = 0;
            hideBubble(bot);
          }
        }

        if (bot.bubble.visible) {
          bot.bubble.position.y = 1.92 + Math.sin(time * 2.4 + bot.phase) * 0.03;
        }
      }

      function setPointer(event: PointerEvent) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const meshes = bots.map((bot) => bot.body);
        const hits = raycaster.intersectObjects(meshes, false);
        const next =
          hits.length > 0 ? (bots.find((bot) => bot.body === hits[0].object) ?? null) : null;
        if (next !== hovered) {
          if (hovered) hovered.hovered = false;
          hovered = next;
          if (hovered) hovered.hovered = true;
          renderer.domElement.style.cursor = hovered ? "pointer" : "grab";
        }
      }

      function onPointerLeave() {
        if (hovered) hovered.hovered = false;
        hovered = null;
        renderer.domElement.style.cursor = "grab";
      }

      function onClick() {
        if (!hovered) return;
        hovered.state = "jump";
        hovered.jumpTime = 0;
        hovered.timer = 1.2;
        say(hovered, LINES[Math.floor(Math.random() * LINES.length)]);
      }

      renderer.domElement.addEventListener("pointermove", setPointer);
      renderer.domElement.addEventListener("pointerleave", onPointerLeave);
      renderer.domElement.addEventListener("click", onClick);

      const animate = () => {
        const dt = Math.min(clock.getDelta(), 0.05);
        const time = clock.elapsedTime;
        if (running && !document.hidden) {
          nextFall -= dt;
          if (nextFall <= 0) {
            const candidate = bots[Math.floor(Math.random() * bots.length)];
            if (candidate.state !== "fall" && candidate.state !== "jump") {
              candidate.state = "fall";
              candidate.timer = 2.4;
              candidate.fallDir = Math.random() < 0.5 ? -1 : 1;
              say(candidate, "I'm okay.");
            }
            nextFall = 12 + Math.random() * 8;
          }
          bots.forEach((bot) => updateBot(bot, dt, time));
          for (let i = 0; i < bots.length; i += 1) {
            for (let j = i + 1; j < bots.length; j += 1) {
              const a = bots[i];
              const b = bots[j];
              const dx = a.x - b.x;
              const min = 1.02;
              if (Math.abs(dx) < min) {
                const push = ((min - Math.abs(dx)) / 2) * (dx >= 0 ? 1 : -1);
                a.x = Math.max(-span, Math.min(span, a.x + push));
                b.x = Math.max(-span, Math.min(span, b.x - push));
                a.group.position.x = a.x;
                b.group.position.x = b.x;
              }
            }
          }
        }
        renderer.render(scene, camera);
      };
      renderer.setAnimationLoop(animate);

      return () => {
        renderer.setAnimationLoop(null);
        renderer.domElement.removeEventListener("pointermove", setPointer);
        renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
        renderer.domElement.removeEventListener("click", onClick);
        resizeObserver.disconnect();
        intersection.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        bots.forEach((bot) => {
          bot.group.traverse((object) => {
            if (object instanceof THREE.Mesh) {
              object.geometry.dispose();
              if (Array.isArray(object.material)) object.material.forEach((m) => m.dispose());
              else object.material.dispose();
            }
          });
          bot.bubbleTexture.dispose();
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
    } catch {
      if (fallbackRef.current) fallbackRef.current.style.display = "block";
      return;
    }
  }, []);

  return (
    <div className="hero-canvas" ref={containerRef}>
      <div className="hero-fallback" ref={fallbackRef} aria-hidden="true">
        {CREW.map((member) => (
          <Mascot
            key={member.color}
            color={member.color}
            width={member.width}
            height={member.height}
            style={{
              position: "absolute",
              left: member.left,
              bottom: 0,
              transform: `rotate(${member.rotate}deg)`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
