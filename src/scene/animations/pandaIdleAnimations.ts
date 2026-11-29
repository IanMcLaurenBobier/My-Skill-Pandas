import gsap from 'gsap';
import { StationId } from '../../data/workstations';
import { StationSceneHandle } from '../buildWorkspace';

export interface PandaIdleController {
  dispose: () => void;
}

/**
 * Creates character-specific GSAP idle animation timelines for all four pandas:
 * subtle breathing, nodding, curious head tilts, monitor glances, and typing motions.
 */
export function createPandaIdleAnimations(
  stations: Record<StationId, StationSceneHandle>
): PandaIdleController {
  const timelines: gsap.core.Timeline[] = [];

  const setupStationPanda = (id: StationId, index: number) => {
    const { panda } = stations[id];
    const baseY = panda.torso.position.y;
    const baseRotX = panda.baseHeadRotX;
    const baseRotY = panda.baseHeadRotY;
    const baseRotZ = panda.head.rotation.z;

    // 1. Gentle torso breathing bob
    const breathTl = gsap.timeline({
      repeat: -1,
      yoyo: true,
      delay: index * 0.45,
    });
    breathTl.to(panda.torso.position, {
      y: baseY + 0.011,
      duration: 1.65 + index * 0.12,
      ease: 'sine.inOut',
    });
    timelines.push(breathTl);

    // 2. Expressive head choreography: nodding, curious tilts, and glancing between monitors
    const headTl = gsap.timeline({
      repeat: -1,
      delay: index * 0.6,
    });

    if (id === 'it-support') {
      // Helpful nodding (listening on headset) + checking CRT & ticket monitor
      headTl
        .to(panda.head.rotation, {
          x: baseRotX + 0.075,
          y: baseRotY - 0.12,
          z: baseRotZ + 0.06,
          duration: 0.75,
          ease: 'power1.inOut',
        })
        .to(panda.head.rotation, {
          x: baseRotX - 0.02,
          duration: 0.35,
          ease: 'sine.inOut',
        })
        .to(panda.head.rotation, {
          x: baseRotX + 0.06,
          duration: 0.32,
          ease: 'sine.inOut',
        })
        .to(panda.head.rotation, {
          x: baseRotX,
          y: baseRotY + 0.16,
          z: baseRotZ - 0.05,
          duration: 1.15,
          ease: 'power2.inOut',
          delay: 0.3,
        })
        .to(panda.head.rotation, {
          x: baseRotX,
          y: baseRotY,
          z: baseRotZ,
          duration: 0.9,
          ease: 'sine.inOut',
          delay: 0.4,
        });
    } else if (id === 'networking') {
      // Monitoring topology & traffic screens with thoughtful head tilts
      headTl
        .to(panda.head.rotation, {
          y: baseRotY - 0.18,
          z: baseRotZ + 0.09,
          x: baseRotX + 0.03,
          duration: 1.0,
          ease: 'sine.inOut',
        })
        .to(panda.head.rotation, {
          y: baseRotY + 0.14,
          z: baseRotZ - 0.08,
          x: baseRotX - 0.03,
          duration: 1.25,
          ease: 'power1.inOut',
          delay: 0.5,
        })
        .to(panda.head.rotation, {
          x: baseRotX + 0.06,
          duration: 0.4,
          ease: 'sine.inOut',
        })
        .to(panda.head.rotation, {
          x: baseRotX,
          y: baseRotY,
          z: baseRotZ,
          duration: 0.95,
          ease: 'sine.inOut',
          delay: 0.3,
        });
    } else if (id === 'backend') {
      // Deep-focus triple-monitor code scan + deliberate affirmative nods
      headTl
        .to(panda.head.rotation, {
          y: baseRotY + 0.2,
          x: baseRotX + 0.04,
          z: baseRotZ - 0.04,
          duration: 1.1,
          ease: 'sine.inOut',
        })
        .to(panda.head.rotation, {
          y: baseRotY - 0.22,
          x: baseRotX + 0.02,
          z: baseRotZ + 0.05,
          duration: 1.35,
          ease: 'power1.inOut',
          delay: 0.45,
        })
        .to(panda.head.rotation, {
          x: baseRotX + 0.09,
          y: baseRotY,
          z: baseRotZ,
          duration: 0.45,
          ease: 'sine.inOut',
        })
        .to(panda.head.rotation, {
          x: baseRotX,
          duration: 0.4,
          ease: 'sine.inOut',
        })
        .to(panda.head.rotation, {
          x: baseRotX,
          y: baseRotY,
          z: baseRotZ,
          duration: 0.6,
          delay: 0.4,
        });
    } else {
      // Frontend UI designer: playful head tilts evaluating layouts & tablet
      headTl
        .to(panda.head.rotation, {
          z: baseRotZ + 0.11,
          y: baseRotY + 0.12,
          x: baseRotX + 0.04,
          duration: 0.95,
          ease: 'sine.inOut',
        })
        .to(panda.head.rotation, {
          z: baseRotZ - 0.09,
          y: baseRotY - 0.15,
          x: baseRotX - 0.02,
          duration: 1.15,
          ease: 'power1.inOut',
          delay: 0.45,
        })
        .to(panda.head.rotation, {
          x: baseRotX + 0.07,
          z: baseRotZ + 0.03,
          duration: 0.42,
          ease: 'sine.inOut',
        })
        .to(panda.head.rotation, {
          x: baseRotX,
          y: baseRotY,
          z: baseRotZ,
          duration: 0.9,
          ease: 'sine.inOut',
          delay: 0.35,
        });
    }
    timelines.push(headTl);

    // 3. Alternating paw typing bursts with natural micro-pauses
    const typingTl = gsap.timeline({
      repeat: -1,
      delay: index * 0.35,
    });

    const addTypingBurst = (strokes: number, speed: number) => {
      for (let s = 0; s < strokes; s++) {
        const leftStroke = s % 2 === 0;
        typingTl.to(
          leftStroke ? panda.leftArm.rotation : panda.rightArm.rotation,
          {
            x: -0.055,
            duration: speed,
            ease: 'power1.out',
          }
        );
        typingTl.to(
          leftStroke ? panda.leftArm.rotation : panda.rightArm.rotation,
          {
            x: 0.01,
            duration: speed,
            ease: 'power1.in',
          }
        );
      }
    };

    addTypingBurst(6, 0.11);
    typingTl.to(panda.rightArm.rotation, {
      x: -0.02,
      z: -0.03,
      duration: 0.55,
      ease: 'sine.inOut',
    });
    typingTl.to(panda.rightArm.rotation, {
      x: 0,
      z: 0,
      duration: 0.4,
      ease: 'sine.inOut',
    });
    addTypingBurst(8, 0.095);
    typingTl.to({}, { duration: 0.65 }); // Brief pause between typing bursts

    timelines.push(typingTl);
  };

  (['it-support', 'networking', 'backend', 'frontend'] as StationId[]).forEach(
    (id, index) => setupStationPanda(id, index)
  );

  return {
    dispose: () => {
      timelines.forEach((tl) => tl.kill());
    },
  };
}
