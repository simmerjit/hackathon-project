import { motion, useMotionValue, useAnimationFrame, useTransform } from 'motion/react';
import { useState, useRef } from 'react';

const ShinyText = ({
  text,
  disabled = false,
  speed = 3,
  className = '',
  color = '#c9a227',
  shineColor = '#fff8e1',
  spread = 100,
}) => {
  const progress = useMotionValue(0);
  const elapsedRef = useRef(0);
  const lastTimeRef = useRef(null);
  const animationDuration = speed * 1000;

  useAnimationFrame(time => {
    if (disabled) { lastTimeRef.current = null; return; }
    if (lastTimeRef.current === null) { lastTimeRef.current = time; return; }
    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;
    elapsedRef.current += deltaTime;
    const cycleDuration = animationDuration;
    const cycleTime = elapsedRef.current % (cycleDuration * 2);
    if (cycleTime < cycleDuration) {
      progress.set((cycleTime / cycleDuration) * 100);
    } else {
      progress.set(100 - ((cycleTime - cycleDuration) / cycleDuration) * 100);
    }
  });

  const backgroundPosition = useTransform(progress, p => `${150 - p * 2}% center`);

  const gradientStyle = {
    backgroundImage: `linear-gradient(${spread}deg, ${color} 0%, ${color} 35%, ${shineColor} 50%, ${color} 65%, ${color} 100%)`,
    backgroundSize: '200% auto',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  };

  return (
    <motion.span className={className} style={{ ...gradientStyle, backgroundPosition }}>
      {text}
    </motion.span>
  );
};

export default ShinyText;
