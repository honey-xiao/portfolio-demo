"use client";

/**
 * Єдине місце, звідки сайт бере GSAP.
 *
 * Тут бібліотека налаштовується один раз: реєструються плагіни
 * (ScrollTrigger — рух при скролі, useGSAP — хук для React).
 * Компоненти імпортують `gsap`, `ScrollTrigger` і `useGSAP` лише звідси,
 * а не напряму з пакетів, щоб плагіни завжди були зареєстровані.
 *
 * Кожна анімація:
 * - живе в клієнтському компоненті всередині `useGSAP(..., { scope })`;
 * - запускається лише без «зменшеного руху» — через `REDUCED_MOTION`.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Умови для `gsap.matchMedia()`: рух — лише коли людина не просила
 * його зменшити в налаштуваннях системи. Без руху блоки просто видно.
 */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export { gsap, ScrollTrigger, useGSAP };
