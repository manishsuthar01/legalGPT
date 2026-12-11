"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";

const features = [
  {
    title: "Risk Alerts",
    tagline: "Liability protection",
    description: "Catch one-sided terms, hidden fees, and liability traps before signing.",
  },
  {
    title: "Plain-English Edits",
    tagline: "Balanced wording",
    description: "Get fair replacement wording you can copy straight into your draft.",
  },
  {
    title: "Private by Default",
    tagline: "Your workspace",
    description: "Agreements stay private in your account. Delete any file with one click.",
  },
];

export function Features() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Each card follows the same top-left diagonal trajectory in sequence
  const y0 = useTransform(scrollYProgress, [0.0, 0.76], [32, -40]);
  const x0 = useTransform(scrollYProgress, [0.0, 0.76], [16, -20]);

  const y1 = useTransform(scrollYProgress, [0.12, 0.88], [32, -40]);
  const x1 = useTransform(scrollYProgress, [0.12, 0.88], [16, -20]);

  const y2 = useTransform(scrollYProgress, [0.24, 1.0], [32, -40]);
  const x2 = useTransform(scrollYProgress, [0.24, 1.0], [16, -20]);

  const cardTransforms = [
    { x: x0, y: y0 },
    { x: x1, y: y1 },
    { x: x2, y: y2 },
  ];

  return (
    <section
      ref={sectionRef}
      id="features"
      className="capabilities"
      aria-labelledby="capabilities-title"
    >
      <motion.div
        className="section-intro"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <p className="section-label">WHAT YOU GET</p>
        <h2 id="capabilities-title">
          Built to protect <br />
          what you <em>sign</em>
        </h2>
      </motion.div>

      <div className="capability-list">
        {features.map((feature, index) => (
          <motion.article
            key={feature.title}
            style={prefersReducedMotion ? undefined : cardTransforms[index]}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: 0.45,
              delay: index * 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <p className="feature-tag">
              <span>{String(index + 1).padStart(2, "0")}</span>
              <span aria-hidden="true" className="opacity-40 mx-1.5">/</span>
              <span>{feature.tagline}</span>
            </p>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
